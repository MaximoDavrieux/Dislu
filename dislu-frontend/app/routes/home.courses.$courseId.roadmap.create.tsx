import { useLoaderData } from "@remix-run/react";
import { useState, useRef } from "react";
import { CourseData, Section } from "./home.courses.$courseId";
import { CardHeader, CardTitle, CardDescription } from "~/components/ui/card";
import { Form, Link } from "@remix-run/react";
import { Button } from "~/components/ui/button";
import { Dropzone, DropzoneContent, DropzoneEmptyState } from '~/components/ui/dropzone/file-upload';

import { X, FileText } from "lucide-react";
export default function createRoadmap() {

    const { courseData } = useLoaderData<{ courseData: CourseData }>();

    const [files, setFiles] = useState<File[]>([]);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const syncInputFiles = (updatedFiles: File[]) => {
        if (fileInputRef.current) {
            const dt = new DataTransfer();
            updatedFiles.forEach(f => dt.items.add(f));
            fileInputRef.current.files = dt.files;
        }
    };

    const handleDrop = (newFiles: File[]) => {
        // siempre reemplaza por un solo archivo
        const updatedFiles = [newFiles[0]];
        setFiles(updatedFiles);
        syncInputFiles(updatedFiles);
    };

    const handleRemove = () => {
        setFiles([]);
        syncInputFiles([]);
    };

    return (
        <div className="@container/main flex flex-1 flex-col gap-2">
            <CardHeader>
                <div>
                    <CardTitle className="text-2xl">{courseData.name}</CardTitle>
                </div>
                <CardDescription>
                    {courseData.description}
                    <br />
                    Subí el archivo correspondiente al curso:
                </CardDescription>
            </CardHeader>

            <Form method="post" encType="multipart/form-data">
                <div className="max-w-xl mx-auto w-full">
                    <Dropzone
                        accept={{ "application/pdf": [] }}
                        maxFiles={1}          // solo un archivo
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
                    name="material"
                    accept="application/pdf"
                    hidden
                    ref={fileInputRef}
                />

                {files.length > 0 && (
                    <div className="mt-4 max-w-xl mx-auto w-full">
                        <h3 className="text-lg font-semibold mb-2">Archivo seleccionado:</h3>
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
                                                    {(file.size / 1024 / 1024).toFixed(2)} MB — {file.type}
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

                <div className="mt-4 flex justify-center">
                    <Button type="submit">Submit</Button>
                </div>
            </Form>

            <hr />
            <Link to="./exam">Realizar examen</Link>
        </div>
    );


}
