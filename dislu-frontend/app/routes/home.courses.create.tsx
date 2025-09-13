import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { Form, useActionData, useLoaderData } from "@remix-run/react";
import { useRouteError, isRouteErrorResponse } from "@remix-run/react";
import { useState, useEffect } from "react";
import { createCourse } from "~/utils/course.server";
import { CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Label } from "~/components/ui/label";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { InstitutionData } from "~/utils/types.server";
import { fetchInstitutions } from "~/utils/institution.server";
import { Checkbox } from "~/components/ui/checkbox"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    SelectGroup,
    SelectLabel
} from "~/components/ui/select";
import { Toaster, toast } from "sonner";
import { json } from "@remix-run/node";

export async function loader({ request }: LoaderFunctionArgs) {
    const institutionsData: InstitutionData[] = await (await fetchInstitutions(request)).json();
    console.log(institutionsData);
    return { institutionsData }
}
//TODO: La idea seria tirar los check del reponse en el back. Ahi ya estan los mensajes, lo que 
export async function action({ request }: ActionFunctionArgs) {
    const courseData = Object.fromEntries(await request.formData());
    const response = await createCourse(request, JSON.stringify(courseData));
    console.log("response status:", response.status);

    return await response.json()

    if (response.status === 401) {
        throw new Response(JSON.stringify({ error: "No estás autorizado para crear un curso" }), { status: 401 });
    }

    if (response.status === 200 || response.status === 201) {
        return new Response(JSON.stringify({ message: "Curso creado con éxito" }), { status: 201 });
    }
    console.log(response);
}

export function ErrorBoundary() {
    const error = useRouteError();

    if (isRouteErrorResponse(error)) {
        return (
            <div style={{ color: "red" }}>
                Error {error.status}: {error.data || error.statusText}
            </div>
        );
    }

    return <div style={{ color: "red" }}>Ocurrió un error inesperado</div>;
}

export default function Create() {
    const { institutionsData } = useLoaderData<{ institutionsData: InstitutionData[] }>();
    const data = useActionData<typeof action>();
    console.log("Data del action " + data);
    // Estado para el select de institución
    const [institution, setInstitution] = useState("");


    //useEffect(() => {
    //   if (data?.message) toast.success(data.message);
    //  if (data?.error) toast.error(data.error);
    // }, [data]);

    return (
        <div className="flex min-h-svh w-full  p-6 md:p-10">


            <div className="w-full max-w-sm">

                <CardHeader>
                    <div><CardTitle className="text-2xl"> Crear curso
                    </CardTitle>
                    </div>
                    <CardDescription>
                        Completá todos los datos de tu curso
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Form method="post">
                        <div className="flex flex-col gap-6">
                            <div className="grid gap-2">

                                <Label htmlFor="name">Nombre del curso:</Label>
                                <Input
                                    name="name"
                                    type="text"
                                    className="border p-1 rounded"
                                    placeholder="Introduccion a ..."
                                    required
                                />

                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="name">Clave: </Label>
                                <Input
                                    name="matriculation_key"
                                    type="text"
                                    className="border p-1 rounded"
                                    placeholder="12345..."
                                    required
                                />

                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="institution_id">
                                    Institución:</Label>
                                <Select value={institution} onValueChange={setInstitution} required>
                                    <SelectTrigger id="institution" name="institution_id"
                                        className="border p-1 rounded">
                                        <SelectValue placeholder="Seleccionar institución" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-white dark:bg-gray-900 border rounded shadow-md">
                                        <SelectGroup>
                                            <SelectLabel>Institutos</SelectLabel>
                                            {institutionsData.map((inst) => (
                                                <SelectItem key={inst.id} value={inst.id}>
                                                    {inst.name}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                {/* este input es lo que viaja al backend */}
                                <input type="hidden" name="institution_id" value={institution} />
                            </div>
                            <div className="flex items-start gap-3">
                                <Checkbox
                                    id="is_self_enrollment_allowed"
                                    name="is_self_enrollment_allowed"
                                    defaultChecked
                                />
                                <div className="grid gap-2">
                                    <Label htmlFor="is_self_enrollment_allowed"> Auto-matriculación
                                    </Label>
                                </div>
                            </div>
                            <div className="grid gap-6">
                                <Button type="submit" variant="outline"
                                    className="bg-blue-500 text-white px-3 py-1 rounded">
                                    Crear
                                </Button>
                                {data?.error ? (
                                    <div style={{ color: "red", marginBottom: "1rem" }}>
                                        {data.error}
                                    </div>
                                ) : data?.message ? (
                                    <div style={{ color: "green", marginBottom: "1rem" }}>
                                        {data.message}
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    </Form>
                </CardContent>
            </div>
        </div>
    )
}

