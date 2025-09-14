import { LoaderFunctionArgs, json } from "@remix-run/node";
import { useEffect, useState } from "react";
import { Form, useFetcher, useLocation } from "@remix-run/react";
import { CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { fetchUserCourses } from "~/utils/course.server";
import { Course } from "~/utils/types.server";
import { Label } from "~/components/ui/label";

//NOTE: Esto se puede hacer con redis mejor
let coursesCache: Course[] | null = null;

export async function loader({ request }: LoaderFunctionArgs) {
    if (!coursesCache) {
        coursesCache = await (await fetchUserCourses(request)).json();
    }

    const url = new URL(request.url);
    console.log("Esto es un search" + url);
    const query = url.searchParams.get("q")?.toLowerCase() ?? "";

    const filtered = coursesCache?.filter((c) =>
        c.name.toLowerCase().includes(query)
    );

    return { courses: filtered };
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
                            <ul className="mt-2 space-y-1">
                                {fetcher.data.courses.length > 0 ? (
                                    fetcher.data.courses.map((c) => (
                                        <li key={c.id}
                                            className=" border rounded bg-gray-800 
                                            hover:bg-white hover:text-black hover:shadow-md 
                                            transition duration-200 cursor-pointer "
                                            onClick={() => setSelectedCourseId(c.id)}
                                        >
                                            {c.name}
                                            {selectedCourseId === c.id && (
                                                <Form method="post">

                                                    <hr></hr>
                                                    <div className="grid grid-cols-2 p-1 ">
                                                        <div className="flex flex-col gap-2 mx-4">
                                                            <Label htmlFor="clave">Clave</Label>
                                                            <Input
                                                                name="clave"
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

