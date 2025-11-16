'use client';
import {
    Form,
    Link,
    useRouteLoaderData,
    useLoaderData,
    useActionData,
    useNavigation,
    useNavigate,
} from "@remix-run/react";

import { Label } from "~/components/ui/label";
import { Button } from "~/components/ui/button";
import { CourseData } from "./home.courses.$courseId";
import {ActionFunctionArgs, LoaderFunctionArgs, redirect} from "@remix-run/node";
import {
    Dropzone,
    DropzoneContent,
    DropzoneEmptyState,
} from "~/components/ui/dropzone/file-upload";

import { Spinner } from "~/components/ui/spinner";

import { X, FileText, UploadCloud } from "lucide-react"; // Importar icono UploadCloud
import { useState, useRef, useEffect } from "react";
import {generateRoadmap, uploadMaterial} from "~/utils/roadmap.server";
import { motion, AnimatePresence } from "framer-motion";


export async function loader({ params }: LoaderFunctionArgs) {
    return params.roadmapId;
}

export async function action({ request }: ActionFunctionArgs) {
    console.log("Uploading material...");
    const formData = await request.formData();
    try {
        const response = await uploadMaterial(request, formData);

        // Leemos el body como texto
        const text = await response.text();
        console.log("Response text:", text);

        // Intentamos parsear como JSON
        let json: any;
        try {
            json = JSON.parse(text);
        } catch {
            json = { error: text || "Error desconocido" };
        }

        // Manejo de estado HTTP
        if (!response.ok) {
            // Cualquier error HTTP se envía al frontend como json.error
            return json;
        }
        const cleanBody: Record<string, any> = {};
        for (const [key, value] of formData.entries()) {
            if (value instanceof File) continue;
            cleanBody[key] = value;
        }
        const roadmapResponse = await generateRoadmap(
            request,
            JSON.stringify(cleanBody)
        );
        const jsonResponse = await roadmapResponse.json();
        return { ...jsonResponse, roadmap_id: cleanBody.roadmap_id };
    } catch (err: unknown) {
        console.error("Error en action:", err);
        return { error: (err as Error).message || "Error desconocido" };
    }
}

// ------------------------------------------------
// --- COMPONENTE DE LA LISTA DE ARCHIVOS ---
// ------------------------------------------------

interface FileListProps {
    files: File[];
    handleRemove: (index: number) => void;
}

const UploadedFileList = ({ files, handleRemove }: FileListProps) => (
    <div className="mt-4 p-4 border border-[hsl(var(--border))] rounded bg-[hsl(var(--secondary))]">
        <h3 className="text-base font-semibold mb-3 text-[hsl(var(--foreground))] flex items-center gap-2">
            <FileText size={18} />
            Archivos seleccionados ({files.length}/5):
        </h3>
        <ul className="space-y-2">
            {files.map((file, idx) => {
                const previewUrl = URL.createObjectURL(file);
                return (
                    <li
                        key={idx}
                        className="flex justify-between items-center rounded border border-[hsl(var(--border))] p-3 bg-[hsl(var(--card))] text-sm"
                    >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                            <FileText className="text-[hsl(var(--primary))]" size={20} />
                            <div className="min-w-0">
                                <a
                                    href={previewUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-medium text-[hsl(var(--foreground))] hover:text-[hsl(var(--primary))] hover:underline truncate"
                                    title={file.name}
                                >
                                    {file.name}
                                </a>
                                <p className="text-xs text-[hsl(var(--muted-foreground))]">
                                    {(file.size / 1024 / 1024).toFixed(2)} MB
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => handleRemove(idx)}
                            className="ml-4 p-1 rounded-full text-[hsl(var(--destructive))] hover:bg-[hsl(var(--destructive)/0.1)] transition-colors"
                            aria-label={`Eliminar ${file.name}`}
                        >
                            <X size={16} />
                        </button>
                    </li>
                );
            })}
        </ul>
    </div>
);


// ------------------------------------------------
// --- COMPONENTE PRINCIPAL ---
// ------------------------------------------------
export default function Upload() {
    const data = useRouteLoaderData<{ courseData: CourseData }>(
        "routes/home.courses.$courseId"
    );
    if (!data) return null;
    const roadmapId = useLoaderData<string>();
    const { courseData } = data;

    const roadmapData = courseData.roadmaps.find(
        (roadmap) => roadmap.id == roadmapId
    );

    const [files, setFiles] = useState<File[]>([]);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const navigate = useNavigate();

    // ✅ NUEVO: sincroniza Dropzone con input hidden
    const syncInputFiles = (updatedFiles: File[]) => {
        setFiles(updatedFiles);
        if (fileInputRef.current) {
            const dt = new DataTransfer();
            updatedFiles.forEach((f) => dt.items.add(f));
            fileInputRef.current.files = dt.files;
        }
    };

    const handleDrop = (newFiles: File[]) => {
        const currentCount = files.length;
        const newTotal = currentCount + newFiles.length;
        let filesToAdd = newFiles;

        // Limitar a 5 archivos totales
        if (newTotal > 5) {
            filesToAdd = newFiles.slice(0, 5 - currentCount);
            if (filesToAdd.length === 0) {
                setErrorMessage("Ya has alcanzado el límite de 5 archivos.");
                setTimeout(() => setErrorMessage(null), 3000);
                return;
            }
        }

        // 🔹 usamos syncInputFiles en lugar de setFiles directamente
        syncInputFiles([...files, ...filesToAdd]);
    };

    const handleRemove = (index: number) => {
        const updatedFiles = files.filter((_, i) => i !== index);
        // 🔹 usamos syncInputFiles en lugar de setFiles directamente
        syncInputFiles(updatedFiles);
    };

    const result = useActionData<typeof action>();
    const navigation = useNavigation();
    const isLoading =
        navigation.state === "loading" || navigation.state === "submitting";

    // ✅ Mostrar modal flotante de éxito/error
    useEffect(() => {
        if (!result) return;

        if (result?.message) {
            setSuccessMessage(result.message);
            setTimeout(() => {
                setSuccessMessage(null);
                // navigate(".."); // Comentado para permitir ver el mensaje de éxito antes de redirigir
            }, 1000);

            // Redirección separada para que el mensaje de éxito se muestre inmediatamente antes de la navegación
            setTimeout(() => {
                navigate("../.."); // vuelvo al listado de roadmaps directamente.
            }, 1500);

        } else if (result?.error) {
            setErrorMessage(result.error);
            setTimeout(() => setErrorMessage(null), 3000);
        }
    }, [result, navigate]);

    return (
        <div className="flex flex-col items-center p-4">

            {/* 📝 Contenedor y Título Mejorados */}
            <div className="w-full max-w-2xl bg-[hsl(var(--card))] p-6 md:p-8 rounded-xl shadow-lg border border-[hsl(var(--border))]">
                <p className="text-lg text-[hsl(var(--muted-foreground))] mb-6 border-b border-[hsl(var(--border))] pb-3">
                    Adjunta los archivos PDF para generar el Roadmap: <span className="font-bold text-[hsl(var(--foreground))]">{roadmapData?.name}</span>
                </p>

                <Form method="post" encType="multipart/form-data" className="space-y-6">
                    {/* Sección de Dropzone */}
                    <div className="space-y-2">
                        <Label htmlFor="material" className="text-sm font-medium text-[hsl(var(--foreground))]">
                            Adjuntar Archivos (PDF, máximo 5)
                        </Label>
                        <Dropzone
                            accept={{ "application/pdf": [] }}
                            maxFiles={5}
                            maxSize={1024 * 1024 * 10} // 10 MB
                            minSize={1024}
                            onDrop={handleDrop}
                            onError={console.error}
                            src={files}
                            // Estilo de Dropzone mejorado con colores temáticos
                            className="rounded-xl border-2 border-dashed border-[hsl(var(--border))] p-8 hover:border-[hsl(var(--primary))] transition-colors duration-200 bg-[hsl(var(--input))]/10"
                        >
                            <DropzoneEmptyState />
                            <DropzoneContent />
                        </Dropzone>
                    </div>

                    {/* ✅ Lista de Archivos (Componente Separado y Mejorado) */}
                    {files.length > 0 && (
                        <UploadedFileList files={files} handleRemove={handleRemove} />
                    )}

                    {/* Campos ocultos requeridos por la API */}
                    <input
                        type="file"
                        name="file"
                        accept="application/pdf"
                        multiple
                        hidden
                        ref={fileInputRef}
                    />
                    <input
                        type="hidden"
                        name="roadmap_id"
                        value={roadmapData?.id}
                    />

                    {/* Controles y Botones */}
                    <div className="flex justify-end pt-4 gap-4">
                        <Button
                            asChild
                            variant="outline" // Uso de variante outline para consistencia
                            className="rounded text-base px-5 py-3"
                        >
                            <Link to="../..">Cancelar</Link>
                        </Button>
                        <Button
                            name="intent"
                            type="submit"
                            value="upload"
                            className="px-6 py-2 text-base flex items-center justify-center gap-2 rounded"
                            disabled={files.length === 0 || isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <Spinner variant="circle-filled" size={18} />
                                    Generando...
                                </>
                            ) : (
                                "Generar Roadmap"
                            )}
                        </Button>
                    </div>
                </Form>
            </div>

            {/* Overlay de carga (Sin cambios significativos) */}
            <AnimatePresence>
                {isLoading && (
                    <motion.div
                        key="overlay"
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        <motion.div
                            className="flex flex-col items-center gap-4"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                        >
                            <Spinner
                                variant="circle-filled"
                                size={48}
                                className="text-white"
                            />
                            <p className="text-white font-semibold">
                                {navigation.state === "submitting"
                                    ? "Generando roadmap..."
                                    : "Cargando..."}
                            </p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ✅ Modal de éxito flotante (Usando colores temáticos) */}
            <AnimatePresence>
                {successMessage && (
                    <motion.div
                        initial={{ opacity: 0, x: 50, y: -10 }}
                        animate={{ opacity: 1, x: 0, y: 0 }}
                        exit={{ opacity: 0, x: 50, y: -10 }}
                        transition={{ duration: 0.3 }}
                        className="fixed top-6 right-6 z-[60] bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))] px-6 py-3 rounded-lg shadow-lg"
                    >
                        {successMessage}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ❌ Modal de error flotante (Usando colores temáticos) */}
            <AnimatePresence>
                {errorMessage && (
                    <motion.div
                        initial={{ opacity: 0, x: 50, y: -10 }}
                        animate={{ opacity: 1, x: 0, y: 0 }}
                        exit={{ opacity: 0, x: 50, y: -10 }}
                        transition={{ duration: 0.3 }}
                        className="fixed top-6 right-6 z-[60] bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))] px-6 py-3 rounded-lg shadow-lg"
                    >
                        {errorMessage}
                    </motion.div>
                )}
            </AnimatePresence>

        </div>
    );
}
