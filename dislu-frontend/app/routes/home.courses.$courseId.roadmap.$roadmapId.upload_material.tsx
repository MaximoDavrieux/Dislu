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

import { X, FileText } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { uploadMaterial } from "~/utils/roadmap.server";
import { motion, AnimatePresence } from "framer-motion";
import {Handle} from "~/routes/home.courses.$courseId";

// ------------------------------------------------
// --- NUEVO: CONFIGURACIÓN DEL BREADCRUMB (HANDLE) ---
// ------------------------------------------------
export const handle: Handle = {
    // Título estático para esta ruta
    breadcrumb: 'Subir Material',
};

export async function loader({ params }: LoaderFunctionArgs) {
    return params.roadmapId;
}

export async function action({ request }: ActionFunctionArgs) {
    const formData = await request.formData();
    const response = await uploadMaterial(request, formData);
    console.log(response);
    const json = await response.json();

    if (response.ok) {
        // Redirige al índice del curso con mensaje de éxito
        return redirect(`../../?success=${encodeURIComponent("Material subido con éxito")}`);
    }

    return json;
}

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

    const syncInputFiles = (updatedFiles: File[]) => {
        if (fileInputRef.current) {
            const dt = new DataTransfer();
            updatedFiles.forEach((f) => dt.items.add(f));
            fileInputRef.current.files = dt.files;
        }
    };

    const handleDrop = (newFiles: File[]) => {
        const updatedFiles = [...files, ...newFiles].slice(0, 5);
        setFiles(updatedFiles);
        syncInputFiles(updatedFiles);
    };

    const handleRemove = (index: number) => {
        const updatedFiles = files.filter((_, i) => i !== index);
        setFiles(updatedFiles);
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
                navigate("..");
            }, 2000);
        } else if (result?.error) {
            setErrorMessage(result.error);
            setTimeout(() => setErrorMessage(null), 3000);
        }
    }, [result, navigate]);

    return (
        <div className="@container/main w-96 mx-auto">
            <h1>
                Subir material para generar el roadmap: {roadmapData?.name}
            </h1>

            <Form method="post" encType="multipart/form-data">
                <Label htmlFor="material">Archivo pdf del material</Label>
                <div className="max-w-xl mx-auto w-full">
                    <Dropzone
                        accept={{ "application/pdf": [] }}
                        maxFiles={5}
                        maxSize={1024 * 1024 * 10}
                        minSize={1024}
                        onDrop={handleDrop}
                        onError={console.error}
                        src={files}
                        className="rounded-lg border-2 border-dashed border-gray-300 p-6"
                    >
                        <DropzoneEmptyState />
                        <DropzoneContent />
                    </Dropzone>
                </div>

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

                {files.length > 0 && (
                    <div className="mt-4 max-w-xl mx-auto w-full">
                        <h3 className="text-lg font-semibold mb-2">
                            Archivos seleccionados:
                        </h3>
                        <ul>
                            {files.map((file, idx) => {
                                const previewUrl = URL.createObjectURL(file);
                                return (
                                    <li
                                        key={idx}
                                        className="flex justify-between items-center rounded-md border p-2 text-sm"
                                    >
                                        <div className="flex items-center gap-3">
                                            <FileText className="text-red-500" size={20} />
                                            <div>
                                                <a
                                                    href={previewUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="font-medium hover:underline"
                                                >
                                                    {file.name}
                                                </a>
                                                <p className="text-gray-500">
                                                    {(file.size / 1024 / 1024).toFixed(2)} MB —{" "}
                                                    {file.type}
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleRemove(idx)}
                                            className="ml-4 text-red-500 hover:text-red-700"
                                        >
                                            <X size={16} />
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                )}

                <div className="flex justify-center mt-10 gap-6">
                    <Button
                        asChild
                        variant="ghost"
                        className="text-base px-5 py-3 rounded"
                    >
                        <Link to="..">Volver</Link>
                    </Button>
                    <Button
                        name="intent"
                        type="submit"
                        value="upload"
                        className="px-6 py-2 text-base flex items-center justify-center gap-2 bg-blue-500 text-white rounded"
                        disabled={files.length === 0}
                    >
                        Subir
                    </Button>
                </div>
            </Form>

            {/* Overlay de carga */}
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
                                    ? "Subiendo archivos..."
                                    : "Cargando..."}
                            </p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ✅ Modal de éxito flotante */}
            <AnimatePresence>
                {successMessage && (
                    <motion.div
                        initial={{ opacity: 0, x: 50, y: -10 }}
                        animate={{ opacity: 1, x: 0, y: 0 }}
                        exit={{ opacity: 0, x: 50, y: -10 }}
                        transition={{ duration: 0.3 }}
                        className="fixed top-6 right-6 z-50 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg"
                    >
                        {successMessage}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ❌ Modal de error flotante (opcional) */}
            <AnimatePresence>
                {errorMessage && (
                    <motion.div
                        initial={{ opacity: 0, x: 50, y: -10 }}
                        animate={{ opacity: 1, x: 0, y: 0 }}
                        exit={{ opacity: 0, x: 50, y: -10 }}
                        transition={{ duration: 0.3 }}
                        className="fixed top-6 right-6 z-50 bg-red-600 text-white px-6 py-3 rounded-lg shadow-lg"
                    >
                        {errorMessage}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}