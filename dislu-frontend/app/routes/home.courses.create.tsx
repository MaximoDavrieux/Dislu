import {ActionFunctionArgs} from "@remix-run/node";
import {Form, useActionData} from "@remix-run/react";
import {useEffect} from "react";
import {createCourse} from "~/utils/course.server";
import {CardContent, CardDescription, CardHeader, CardTitle} from "~/components/ui/card";
import {Label} from "~/components/ui/label";
import {Input} from "~/components/ui/input";
import {Button} from "~/components/ui/button";
import {Checkbox} from "~/components/ui/checkbox"

export async function loader() {
    //TODO: fetch de los datos que se necesitan (Como la instituciones)

    return {}
}

export default function Create() {
    const data = useActionData<typeof action>();

    useEffect(() => {
        if (data?.message) {
            alert(data.message);
        }
    }, [data]);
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
                            <div className="grid gap-2"><Label htmlFor="name">Clave: </Label>
                                <Input
                                    name="matriculation_key"
                                    type="text"
                                    className="border p-1 rounded"
                                    placeholder="12345..."
                                    required
                                />

                            </div>
                            <div className="grid gap-2"><Label htmlFor="institution_id">Institución:</Label>
                                <Input
                                    name="institution_id"
                                    type="text"
                                    className="border p-1 rounded"
                                    placeholder="UTN"
                                    required
                                />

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
                                    {data?.error && (
                                        <div style={{color: "red", marginBottom: "1rem"}}>
                                            {data.error}
                                        </div>
                                    )}
                                </Button>
                            </div>

                        </div>
                    </Form>
                </CardContent>
            </div>
        </div>
    )
}


export async function action({request}: ActionFunctionArgs) {
    const courseData = Object.fromEntries(await request.formData());

    console.log(JSON.stringify(courseData));
    const response = await createCourse(request, JSON.stringify(courseData));
    if (!response.ok) return new Response("You are not autorized to create a course", {status: 401});

    return JSON.stringify({message: "Curso creado con éxito"});


}
