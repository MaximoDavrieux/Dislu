import { LoaderFunctionArgs, json } from "@remix-run/node";
import { useEffect, useState } from "react";
import { Form, useFetcher, useLocation } from "@remix-run/react";
import { CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { fetchUserCourses } from "~/utils/course.server";
import { Course } from "~/utils/types.server";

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
export default function SearchCourse() {
    const fetcher = useFetcher<{ courses: any[] }>();
    const [searchTerm, setSearchTerm] = useState("");

    // 🔎 Busca automáticamente mientras escribís
    useEffect(() => {
        if (searchTerm.trim() === "") return;

        const timeout = setTimeout(() => {
            fetcher.load(`?q=${encodeURIComponent(searchTerm)}`);
        }, 300); // debounce 300ms

        return () => clearTimeout(timeout);
    }, [searchTerm]);

    return (
        <div className="flex min-h-svh w-full p-6 md:p-10">
            <div className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle className="text-2xl">Buscador de cursos</CardTitle>
                </CardHeader>
                <CardContent>
                    {/* Podés dejar el Form si querés búsqueda manual con botón */}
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
                                            <li key={c.id} className="p-1 border rounded">
                                                {c.name}
                                            </li>
                                        ))
                                    ) : (
                                        <li className="text-gray-500">No se encontraron cursos</li>
                                    )}
                                </ul>
                            )}

                            <div className="grid gap-6">
                                <Button
                                    type="submit"
                                    variant="outline"
                                    className="p-2 bg-blue-500 text-white rounded"
                                >
                                    Buscar
                                </Button>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </div>
        </div>
    );
}

