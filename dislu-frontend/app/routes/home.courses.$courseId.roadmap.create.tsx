import { Form, Link, useRouteLoaderData, useActionData, redirect } from "@remix-run/react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import type { CourseData, Handle } from "~/routes/home.courses.$courseId";
import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { createRoadmap } from "~/utils/roadmap.server";
import { Label } from "~/components/ui/label";
import { CardHeader, CardTitle } from "~/components/ui/card";
import { Role } from "./types";

export const handle: Handle = {
    breadcrumb: 'Crear Roadmap',
};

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
                <CardTitle className="text-2xl">Crear nuevo Roadmap</CardTitle>
            </CardHeader>

            <Form method="post">
                <Label htmlFor="name">Nombre del roadmap</Label>
                <Input name="name" type="text" required />

                <Label htmlFor="description">Descripción</Label>
                <Input name="description" type="text" required />

                <Label htmlFor="professor_prompt">Prompt para crear el roadmap</Label>
                <Input name="professor_prompt" type="text" />

                <div className="flex justify-center m-8">
                    <Button type="submit" name="intent" value="create" className="flex-1 max-w-[160px] rounded">
                        Crear
                    </Button>
                </div>

                <input type="hidden" name="course_id" value={courseData.id} />
            </Form>

        </div>
    );
};

export async function action({ request, params }: ActionFunctionArgs) {
    const roadmapData = Object.fromEntries(await request.formData());
    const response = await createRoadmap(request, JSON.stringify(roadmapData));
    const json = await response.json();

    if (response.ok) {
        return redirect(`../?success=${encodeURIComponent("Roadmap creado con éxito")}`);
    }
    return json;}