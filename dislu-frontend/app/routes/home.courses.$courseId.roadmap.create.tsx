
import { useState, useRef } from "react";
import { Form, Link, useRouteLoaderData } from "@remix-run/react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { CourseData } from "./home.courses.$courseId";
import { ActionFunctionArgs, UploadHandler } from "@remix-run/node";
import { getStorageKey, fileStorage } from "~/utils/pdfStore.server";
import { unstable_parseMultipartFormData } from "@remix-run/node";
import { createRoadmap } from "~/utils/roadmap.server";
import { Label } from "~/components/ui/label";
import { useActionData } from "@remix-run/react";

import { Dropzone, DropzoneContent, DropzoneEmptyState } from '~/components/ui/dropzone/file-upload';
import { X, FileText } from "lucide-react";
export default function createRoadmapView() {

    const data = useRouteLoaderData<{ courseData: CourseData }>("routes/home.courses.$courseId");
    if (!data) return null; // in case route didn't load yet
    const { courseData } = data;
    const [files, setFiles] = useState<File[]>([]);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const formData = useActionData<typeof action>();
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

        <div className="@container/main w-96 mx-auto">
            <h1>Crear nuevo roadmap</h1>

            <Form method="post" encType="multipart/form-data">

                <Label htmlFor="name">Nombre del roadmap</Label>
                <Input name="name" type="text" />

                <Label htmlFor="description">Descripcion</Label>
                <Input name="description" type="text" />

                <Label htmlFor="promt">Promt para crear el roadmap</Label>
                <Input name="professor_prompt" type="text" />

                <div className="flex justify-center m-8">
                    <Button type="submit" name="intent" value="create" >Crear</Button>
                </div>

                <input type="hidden" name="course_id" value={data.courseData.id} />
            </Form>
            <Form method="post" encType="multipart/form-data">
                <Label htmlFor="material">Archivo pdf del material</Label>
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

                <div className="flex justify-center m-8">
                    <Button name="intent" value="upload">Subir Inhabilitado consultar donde mover </Button>
                </div>
            </Form>
            {formData?.error ? (
                <div style={{ color: "red", marginBottom: "1rem" }}>
                    {formData.error}

                </div>
            ) : formData?.message ? (
                <div style={{ color: "green", marginBottom: "1rem" }}>
                    {formData.message}
                </div>
            ) : null}


            <div className="flex justify-center m-8 ">
                <Link to=".." className="text-blue-600 hover:underline">
                    Volver
                </Link>
            </div>
        </div>
    )
}

export async function action({ request, params }: ActionFunctionArgs) {


    //const data = useRouteLoaderData<{ courseData: CourseData }>("routes/home.courses.$courseId");

    //if (!data) return null; // in case route didn't load yet
    const roadmapData = Object.fromEntries(await request.formData());
    const response = await createRoadmap(request, JSON.stringify(roadmapData));

    console.log("response status:", response.status);
    return await response.json();


    /*
        console.log("Empezo");
        if (intent === "create") {
    
            console.log("Entrooo");
    
            formData.append('course_id', "2");
            const roadmapData = Object.fromEntries(await request.formData());
            res = await createRoadmap(request, JSON.stringify(roadmapData));
        }
    */
    /*const file = formData.get("file") as File;

    const forwardData = new FormData(); // <-- type is FormData
    forwardData.append("file", file, file.name);
    console.log(res); */
}
/*
export async function action({ request, params }: ActionFunctionArgs) {
    console.log(request.headers.get("content-type"));
    const uploadHandler: UploadHandler = async ({ name, filename, data, contentType }) => {

        console.log("Entra", name, filename);
        if (name === 'material') {

            let chunks: Uint8Array[] = [];
            for await (const chunk of data) {
                chunks.push(chunk);
            }
            const fileBuffer = Buffer.concat(chunks);
            const file = new File([fileBuffer], filename ?? 'default', { type: contentType });
            //TODO: Enviar el archivo al back como multipart
            //
            //
            const res = uploadMaterial(

            let storageKey = getStorageKey('1');
            await fileStorage.set(storageKey, file);
            return fileStorage.get(storageKey);
        }
    }
    const formData = await unstable_parseMultipartFormData(request, uploadHandler);
    console.log('Entries' + [...formData.entries()]); // Check what came through
    return null
}
*/
