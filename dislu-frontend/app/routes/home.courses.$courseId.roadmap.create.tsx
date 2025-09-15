import { Form, Link, useRouteLoaderData } from "@remix-run/react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { CourseData } from "./home.courses.$courseId";
import { ActionFunctionArgs, UploadHandler } from "@remix-run/node";
import { getStorageKey, fileStorage } from "~/utils/pdfStore.server";
import { unstable_parseMultipartFormData } from "@remix-run/node";
import { Label } from "~/components/ui/label";
export default function createRoadmap() {

    const data = useRouteLoaderData<{ courseData: CourseData }>("routes/home.courses.$courseId");
    if (!data) return null; // in case route didn't load yet
    const { courseData } = data;

    return (

        <div className="@container/main w-96 mx-auto">
            <h1>Crear nuevo roadmap</h1>
            <Form method="post" encType="multipart/form-data">
                <Label htmlFor="name">Nombre del roadmap</Label>
                <Input name="name" type="text" />

                <Label htmlFor="description">Descripcion</Label>
                <Input name="description" type="text" />

                <Label htmlFor="material">Archivo pdf del material</Label>
                <Input type="file" name='material' />

                <div className="flex justify-center m-8">
                    <Button type="submit">Crear</Button>
                </div>
            </Form>

            <div className="flex justify-center m-8 ">
                <Link to=".." className="text-blue-600 hover:underline">
                    Volver
                </Link>
            </div>
        </div>
    )
}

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

            let storageKey = getStorageKey('1');
            await fileStorage.set(storageKey, file);
            return fileStorage.get(storageKey);
        }
    }
    const formData = await unstable_parseMultipartFormData(request, uploadHandler);
    console.log('Entries' + [...formData.entries()]); // Check what came through
    return null
}
