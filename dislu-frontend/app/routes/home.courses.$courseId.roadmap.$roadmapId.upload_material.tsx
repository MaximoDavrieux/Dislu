'use client';
import {
    Form,
    Link,
    useRouteLoaderData,
    useLoaderData,
    useActionData,
    useNavigation,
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

import { X, FileText } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import {generateRoadmap, uploadMaterial} from "~/utils/roadmap.server";
import { motion, AnimatePresence } from "framer-motion";
import { fixUtf8Encoding } from "~/lib/utils";


export async function loader({ params }: LoaderFunctionArgs) {
    return params.roadmapId;
}

export async function action({ request, params }: ActionFunctionArgs) {
    const formData = await request.formData();
    const files = formData.getAll("file");
    console.log(`Log files: ${files}`);

    const hasFiles = files.length > 0 && files.some(f => f instanceof File && (f as File).size > 0);

    try {
        // Si hay archivos nuevos, subirlos primero
        if (hasFiles) {
            console.log("Uploading material...");
            const response = await uploadMaterial(request, formData);

            // Leemos el body como texto
            const text = await response.text();
            console.log("Response text:", text);

            // Intentamos parsear como JSON
            let json: { error?: string; message?: string };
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
        }

        // Generar roadmap (con materiales recién subidos o con los existentes)
        const cleanBody: Record<string, string> = {};
        for (const [key, value] of formData.entries()) {
            if (value instanceof File) continue;
            cleanBody[key] = value as string;
        }
        
        const roadmapResponse = await generateRoadmap(
            request,
            JSON.stringify(cleanBody)
        );
        const jsonResponse = await roadmapResponse.json();
        
        // ✅ Si fue exitoso, redirigir inmediatamente al listado de roadmaps
        if (jsonResponse.message && !jsonResponse.error) {
            const courseId = params.courseId;
            return redirect(`/home/courses/${courseId}?success=${encodeURIComponent(jsonResponse.message)}`);
        }
        
        // Si hay error, retornar el JSON para mostrarlo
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
// --- COMPONENTE DE MATERIALES EXISTENTES ---
// ------------------------------------------------

interface ExistingMaterialsProps {
    materials: Array<{ id: string; name: string }>;
}

const ExistingMaterialsList = ({ materials }: ExistingMaterialsProps) => (
    <div className="mt-4 p-4 border border-[hsl(var(--border))] rounded bg-[hsl(var(--secondary))]">
        <h3 className="text-base font-semibold mb-3 text-[hsl(var(--foreground))] flex items-center gap-2">
            <FileText size={18} />
            Materiales cargados ({materials.length}):
        </h3>
        <ul className="space-y-2">
            {materials.map((material) => (
                <li
                    key={material.id}
                    className="flex justify-between items-center rounded border border-[hsl(var(--border))] p-3 bg-[hsl(var(--card))] text-sm"
                >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                        <FileText className="text-[hsl(var(--primary))]" size={20} />
                        <div className="min-w-0">
                            <span className="font-medium text-[hsl(var(--foreground))]">
                                {fixUtf8Encoding(material.name)}
                            </span>
                        </div>
                    </div>
                </li>
            ))}
        </ul>
        <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded text-sm text-blue-800 dark:text-blue-200">
            <p className="font-medium">ℹ️ Los materiales ya están cargados</p>
            <p className="mt-1 text-xs">Haz clic en &quot;Generar Roadmap&quot; para procesar estos materiales.</p>
        </div>
    </div>
);


// ------------------------------------------------
// --- COMPONENTE PRINCIPAL ---
// ------------------------------------------------
export default function Upload() {
    // ✅ Todos los hooks primero, antes de cualquier return
    const data = useRouteLoaderData<{ courseData: CourseData }>(
        "routes/home.courses.$courseId"
    );
    const roadmapId = useLoaderData<string>();
    const [files, setFiles] = useState<File[]>([]);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const result = useActionData<typeof action>();
    const navigation = useNavigation();

    // ✅ useEffect para manejar errores (el éxito se maneja con redirect desde el action)
    useEffect(() => {
        if (!result) return;

        if (result?.error) {
            setErrorMessage(result.error);
            setTimeout(() => setErrorMessage(null), 5000);
        }
    }, [result]);

    // Early return después de todos los hooks
    if (!data) return null;
    
    const { courseData } = data;

    const roadmapData = courseData.roadmaps.find(
        (roadmap) => roadmap.id == roadmapId
    );

    // ✅ Verificar si ya hay materiales cargados
    const hasMaterials = roadmapData?.materials && roadmapData.materials.length > 0;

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

    const isLoading =
        navigation.state === "loading" || navigation.state === "submitting";

    return (
        <div className="flex flex-col items-center p-4">

            {/* 📝 Contenedor y Título Mejorados */}
            <div className="w-full max-w-2xl bg-[hsl(var(--card))] p-6 md:p-8 rounded-xl shadow-lg border border-[hsl(var(--border))]">
                <p className="text-lg text-[hsl(var(--muted-foreground))] mb-6 border-b border-[hsl(var(--border))] pb-3">
                    {hasMaterials 
                        ? `Generar el Roadmap: `
                        : `Adjunta los archivos PDF para generar el Roadmap: `}
                    <span className="font-bold text-[hsl(var(--foreground))]">{roadmapData?.name}</span>
                </p>

                <Form method="post" encType="multipart/form-data" className="space-y-6">
                    {hasMaterials ? (
                        // ✅ Vista de materiales existentes (solo lectura)
                        <ExistingMaterialsList materials={roadmapData!.materials} />
                    ) : (
                        // 📤 Vista de carga de archivos (flujo original)
                        <>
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
                        </>
                    )}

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
                            disabled={hasMaterials ? isLoading : (files.length === 0 || isLoading)}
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
