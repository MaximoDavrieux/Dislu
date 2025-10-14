import { LoaderFunctionArgs } from "@remix-run/node";
import { useEffect, useState } from "react";
import { Form, useFetcher, useLocation } from "@remix-run/react";
import { CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { fetchCourseData } from "~/utils/course.server";
import { Course } from "~/utils/types.server";
import { Label } from "~/components/ui/label";
import { ActionFunctionArgs } from "@remix-run/node";
import { useActionData } from "@remix-run/react";
import { enrollOnCourse } from "~/utils/user.server";

//NOTE: Esto se puede hacer con redis mejor
export let coursesCache: Course[] | null = null;

export async function refreshCourses() {
    coursesCache = null;
}

export async function loader({ request }: LoaderFunctionArgs) {
    if (!coursesCache) {
        coursesCache = await (await fetchCourseData(request)).json();
        //console.log(coursesCache);
    }

    const url = new URL(request.url);
    //console.log("Esto es un search " + url);
    const query = url.searchParams.get("q")?.toLowerCase() ?? "";

    const filtered = coursesCache?.filter((c) =>
        c.name.toLowerCase().includes(query)
    );

    return { courses: filtered };
}


export async function action({ request }: ActionFunctionArgs) {
    const enrollData = Object.fromEntries(await request.formData());
    const response = await enrollOnCourse(request, JSON.stringify(enrollData));
    //console.log("Response status " + response.status)
    return response.json();
}


//NOTE: Me quedo horrible pero bueno si quieren cambienlo un toque
export default function SearchCourse() {
    const fetcher = useFetcher<{ courses: any[] }>();
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

    useEffect(() => {
        if (searchTerm.trim() === "") return;

        const timeout = setTimeout(() => {
            fetcher.load(`?q=${encodeURIComponent(searchTerm)}`);
        }, 300); // debounce 300ms

        return () => clearTimeout(timeout);
    }, [searchTerm]);

    const data = useActionData<typeof action>();

    useEffect(() => {
        console.log("Enroll response " + data);
        if (!data) return;

        const msg = data?.message ?? data?.error;
        console.log(msg);
        if (msg) alert(msg);
    }
        , [data]);

    return (
        <div className="@container/main flex flex-1 flex-col gap-2">
            <CardHeader>
                <CardTitle className="text-2xl">Buscador de cursos</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col gap-6">
                    <div className="grid gap-2">
                        <Input
                            type="text"
                            className="border p-1 rounded"
                            placeholder="Descripción o ID de curso..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />

                        {fetcher.data?.courses && (
                            <ul className="mt-2 space-y-4">
                                {fetcher.data.courses.length > 0 ? (
                                    fetcher.data.courses.map((c) => (
                                        <li key={c.id}
                                            className={`border rounded transition duration-200 cursor-pointer
                                                    ${selectedCourseId === c.id
                                                    ? "bg-white text-black shadow-md" // selected style
                                                    : " hover:bg-white hover:text-black hover:shadow-md"}
                                            `}
                                            onClick={() => setSelectedCourseId(c.id)}
                                        >
                                            {c.name}
                                            {selectedCourseId === c.id && (
                                                <Form method="post">
                                                    <input type="hidden" name="course_id" value={c.id} />
                                                    <input type="hidden" name="user_id" value={c.id} />
                                                    <hr></hr>
                                                    <div className="grid grid-cols-2 p-1 ">
                                                        <div className="flex flex-col gap-2 mx-4">
                                                            <Label htmlFor="matriculation_key">Clave</Label>
                                                            <Input
                                                                name="matriculation_key"
                                                                type="password"
                                                                className="border p-1 rounded w-auto "
                                                                required
                                                            />

                                                        </div>
                                                        <div className="flex flex-col mt-auto mx-4 ">
                                                            <Button type="submit" className="ml-auto"> Matricularse </Button>
                                                        </div>

                                                    </div>
                                                </Form>
                                            )}
                                        </li>
                                    ))
                                ) : (
                                    <li className="text-gray-500">No se encontraron cursos</li>
                                )}
                            </ul>
                        )}

                    </div>
                </div>
            </CardContent>
        </div>
    );
}

