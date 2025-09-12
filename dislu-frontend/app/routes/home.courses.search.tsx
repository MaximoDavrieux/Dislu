import { LoaderFunctionArgs, json } from "@remix-run/node";
import { useEffect, useState } from "react";
import { Form, useFetcher } from "@remix-run/react";
import { CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";

export default function SearchCourse() {
    const fetcher = useFetcher<{ courses: any[] }>();
    const [searchTerm, setSearchTerm] = useState("");

    // 🔎 Busca automáticamente mientras escribís
    useEffect(() => {
        if (searchTerm.trim() === "") return;

        const timeout = setTimeout(() => {
            fetcher.load(`/courses?q=${encodeURIComponent(searchTerm)}`);
        }, 300); // debounce 300ms

        return () => clearTimeout(timeout);
    }, [searchTerm, fetcher]);

    return (
        <div className="flex min-h-svh w-full p-6 md:p-10">
            <div className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle className="text-2xl">Buscador de cursos</CardTitle>
                </CardHeader>
                <CardContent>
                    {/* Podés dejar el Form si querés búsqueda manual con botón */}
                    <Form method="get" action="/courses">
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
                    </Form>
                </CardContent>
            </div>
        </div>
    );
}

export async function loader({ request }: LoaderFunctionArgs) {
    const url = new URL(request.url);
    console.log("Esto es un search" + url);
    const query = url.searchParams.get("q")?.toLowerCase() ?? "";

    const exampleCourses = [
        {
            id: "8d7d30a4-2341-4b9f-bc93-97208f47e9f2",
            name: "Introduction to Artificial Intelligence",
        },
        {
            id: "b371ed5d-4c29-4b9b-9314-c2d4c63e07b1",
            name: "Database Design Fundamentals",
        },
        {
            id: "1",
            name: "Redes de Computadoras",
        },
    ];

    const filtered = exampleCourses.filter((c) =>
        c.name.toLowerCase().includes(query)
    );

    return JSON.stringify({ courses: filtered });
}
