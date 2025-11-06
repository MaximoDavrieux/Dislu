'use client';
import {
    Form,
    Link,
    useRouteLoaderData,
    useLoaderData,
    useActionData,
    useNavigation,
} from "@remix-run/react";
// Importamos el tipo Handle del layout padre (dos niveles arriba: ../../)
import type { Handle } from "../../../home.courses.$courseId";

import { Label } from "~/components/ui/label";
import { Button } from "~/components/ui/button";
import { CourseData } from "../../home.courses.$courseId";
import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import {
    Dropzone,
    DropzoneContent,
    DropzoneEmptyState,
} from "~/components/ui/dropzone/file-upload";

import { Spinner } from "~/components/ui/spinner";

import { X, FileText } from "lucide-react";
import { useState, useRef } from "react";
import { uploadMaterial } from "~/utils/roadmap.server";
import { motion, AnimatePresence } from "framer-motion";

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
    return await response.json();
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
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const syncInputFiles = (updatedFiles: File[]) => {
        if (fileInputRef.current) {
            const dt = new DataTransfer();
            updatedFiles.forEach((f) => dt.items.add(f));
            fileInputRef.current.files = dt.files;
        }
    };

    const handleDrop = (newFiles: File[]) => {
        const updatedFiles = [newFiles[0]];
        setFiles(updatedFiles);
        syncInputFiles(updatedFiles);
    };

    const handleRemove = () => {
        setFiles([]);
        syncInputFiles([]);
    };

    const result = useActionData<typeof action>();
    const navigation = useNavigation();
    const isLoading =
        navigation.state === "loading" || navigation.state === "submitting";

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
                        maxFiles={1}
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
                            Archivo seleccionado:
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
                                            onClick={handleRemove}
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

                <div className="flex justify-center m-8">
                    {files.length > 0 ? (
                        <Button
                            name="intent"
                            type="submit"
                            value="upload"
                            className="flex-1 max-w-[160px] rounded"
                        >
                            Subir
                        </Button>
                    ) : (
                        <Button
                            name="intent"
                            disabled
                            type="submit"
                            value="upload"
                            className="flex-1 max-w-[160px] rounded"
                        >
                            Subir
                        </Button>
                    )}
                </div>
            </Form>

            {result?.error ? (
                <div style={{ color: "red", marginBottom: "1rem" }}>
                    {result.error}
                </div>
            ) : result?.message ? (
                <div style={{ color: "green", marginBottom: "1rem" }}>
                    {result.message}
                </div>
            ) : null}

            {/* Overlay animado */}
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
                                    ? "Subiendo archivo..."
                                    : "Cargando..."}
                            </p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}