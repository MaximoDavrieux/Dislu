import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { Form, Link, useLoaderData } from "@remix-run/react";
import { Button } from "~/components/ui/button";
import { fileStorage, getStorageKey } from "~/utils/pdfStore.server";
import { unstable_parseMultipartFormData, type UploadHandler } from "@remix-run/node";
import { CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { fetchCourseData } from "~/utils/course.server";
import { Dropzone, DropzoneContent, DropzoneEmptyState } from '~/components/ui/dropzone/file-upload';
import { useRef, useState } from "react";
import { X, FileText } from "lucide-react"; // 👈 iconos

export default function Course() {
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
        const updatedFiles = [...files, ...newFiles];
        setFiles(updatedFiles);
        syncInputFiles(updatedFiles);
    };

    const handleRemove = (index: number) => {
        const updatedFiles = files.filter((_, i) => i !== index);
        setFiles(updatedFiles);
        syncInputFiles(updatedFiles);
    };

    return (
        <div className="@container/main flex flex-1 flex-col gap-2">
            <CardHeader>
                <div>
                    <CardTitle className="text-2xl">{courseData.name}</CardTitle>
                </div>
                <CardDescription>
                    {courseData.description}
                Subi los archivos correspondientes al curso:
                </CardDescription>
            </CardHeader>

            <Form method="post" encType="multipart/form-data">
                <div className="max-w-xl mx-auto w-full">
                    <Dropzone
                        accept={{ "application/pdf": [] }}
                        maxFiles={10}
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
                    multiple
                    hidden
                    ref={fileInputRef}
                />

                {/* Listado de archivos */}
                {files.length > 0 && (
                    <div className="mt-4 max-w-xl mx-auto w-full">
                        <h3 className="text-lg font-semibold mb-2">Archivos seleccionados:</h3>
                        <ul className="space-y-2">
                            {files.map((file, idx) => {
                                const previewUrl = URL.createObjectURL(file);
                                return (
                                    <li
                                        key={idx}
                                        className="flex justify-between items-center rounded-md border p-2 text-sm"
                                    >
                                        <div className="flex items-center gap-3">
                                            {/* ícono preview */}
                                            <FileText className="text-red-500" size={20} />
                                            <div>
                                                {/* nombre clickeable */}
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

                <div className="mt-4 flex justify-center">
                    <Button type="submit">Submit</Button>
                </div>
            </Form>

            <hr />
            <Link to="./exam">Realizar examen</Link>
        </div>
    );
}

export async function action({ request }: ActionFunctionArgs) {
    console.log(request.headers.get("content-type"));

    const uploadHandler: UploadHandler = async ({ name, filename, data, contentType }) => {
        console.log("Entra", name, filename);

        if (name === "material") {
            let chunks: Uint8Array[] = [];
            for await (const chunk of data) {
                chunks.push(chunk);
            }
            const fileBuffer = Buffer.concat(chunks);
            const file = new File([fileBuffer], filename ?? "default", { type: contentType });

            const storageKey = getStorageKey("1");
            await fileStorage.set(storageKey, file);
            return fileStorage.get(storageKey);
        }
    };

    const formData = await unstable_parseMultipartFormData(request, uploadHandler);
    console.log("Entries", [...formData.entries()]);
    return null;
}

export async function loader({ request, params }: LoaderFunctionArgs) {
    const courseData: CourseData = await (await fetchCourseData(request, params.courseId)).json();
    return { courseData };
}

type CourseData = {
    id: string;
    name: string;
    description: string;
    institution_name: string;
    sections: Section[];
};

export type Section = {
    id: string;
    title: string;
    description: string;
    file_name: string;
};
