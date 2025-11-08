import { Form, Link, useRouteLoaderData, useActionData, redirect } from "@remix-run/react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { CourseData } from "./home.courses.$courseId";
import { ActionFunctionArgs, LoaderFunctionArgs, UploadHandler } from "@remix-run/node";
import { createRoadmap } from "~/utils/roadmap.server";
import { Label } from "~/components/ui/label";
import { CardHeader, CardTitle } from "~/components/ui/card";
import { Role } from "./types";


export default function CreateRoadmapView() {
    const data = useRouteLoaderData<{ courseData: CourseData }>("routes/home.courses.$courseId");
    if (!data) return null;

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
                <CardTitle className="text-2xl text-center mt-8">Crear nuevo Roadmap</CardTitle>
            </CardHeader>

            <Form method="post" className="flex flex-col gap-4 mt-6">
                <div>
                    <Label htmlFor="name">Nombre del roadmap</Label>
                    <Input name="name" type="text" required />
                </div>

                <div>
                    <Label htmlFor="description">Descripción</Label>
                    <Input name="description" type="text" required />
                </div>

                <div>
                    <Label htmlFor="professor_prompt">Prompt para crear el roadmap</Label>
                    <Input name="professor_prompt" type="text" />
                </div>

                <input type="hidden" name="course_id" value={courseData.id} />

                {/* Botones centrados al final del formulario */}
                <div className="flex justify-center mt-10 gap-6">
                    <Button
                        asChild
                        variant="ghost"
                        className="text-base px-5 py-3 rounded"
                    >
                        <Link to="..">Volver</Link>
                    </Button>
                    <Button
                        type="submit"
                        name="intent"
                        value="create"
                        className="px-6 py-2 text-base flex items-center justify-center gap-2 bg-blue-500 text-white rounded"
                    >
                        Crear
                    </Button>
                </div>
            </Form>
        </div>
    );
}




export async function action({ request, params }: ActionFunctionArgs) {
    const roadmapData = Object.fromEntries(await request.formData());
    const response = await createRoadmap(request, JSON.stringify(roadmapData));
    const json = await response.json();

    if (response.ok) {
        // Redirigimos al índice del curso con mensaje de éxito
        return redirect(`../?success=${encodeURIComponent("Roadmap creado con éxito")}`);
    }

    return json;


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
