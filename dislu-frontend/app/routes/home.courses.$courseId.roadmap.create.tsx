import { Form, Link, useRouteLoaderData } from "@remix-run/react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
// Importamos el tipo Handle del layout padre.
import type { CourseData, Handle } from "../home.courses.$courseId";
import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { createRoadmap } from "~/utils/roadmap.server";
import { Label } from "~/components/ui/label";
import { useActionData } from "@remix-run/react";
import { CardHeader, CardTitle } from "~/components/ui/card";
import { Role } from "./types";

// ------------------------------------------------
// --- NUEVO: CONFIGURACIÓN DEL BREADCRUMB (HANDLE) ---
// ------------------------------------------------
export const handle: Handle = {
    // Título estático para esta ruta
    breadcrumb: 'Crear Roadmap',
};


export default function createRoadmapView() {

    const data = useRouteLoaderData<{ courseData: CourseData }>("routes/home.courses.$courseId");
    if (!data) return null; // in case route didn't load yet

    const formData = useActionData<typeof action>();
    const { courseData } = data;
    if (courseData.student.role != Role.PROFESSOR)
        return (<div className="text-center mt-10">
            <h1 className="text-2xl font-bold text-red-500">
                Eres un estudiante no tienes permitido crear un roadmap
            </h1>
        </div>)

    return (

        <div className="@container/main w-96 mx-auto">
            <CardHeader>
                <CardTitle className="text-2xl">Crear nuevo Roadmap</CardTitle>
            </CardHeader>

            <Form method="post" >

                <Label htmlFor="name">Nombre del roadmap</Label>
                <Input name="name" type="text" />

                <Label htmlFor="description">Descripcion</Label>
                <Input name="description" type="text" />

                <Label htmlFor="promt">Promt para crear el roadmap</Label>
                <Input name="professor_prompt" type="text" />

                <div className="flex justify-center m-8">
                    <Button type="submit" name="intent" value="create" className="flex-1 max-w-[160px] rounded" >Crear</Button>
                </div>
                <input type="hidden" name="course_id" value={data.courseData.id} />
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