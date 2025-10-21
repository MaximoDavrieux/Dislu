import { LoaderFunctionArgs, ActionFunctionArgs } from "@remix-run/node";
import { useEffect, useState } from "react";
import { Form, useFetcher, useActionData } from "@remix-run/react";
import { CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { Label } from "~/components/ui/label";
import {
    Dialog,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "~/components/ui/dialog";
import { fetchCourseData } from "~/utils/course.server";
import { enrollOnCourse } from "~/utils/user.server";
import { Course } from "~/utils/types.server";
import { Portal } from "@radix-ui/react-portal";
import { AnimatePresence, motion } from "framer-motion";

// Cache
export let coursesCache: Course[] | null = null;

export async function refreshCourses() {
    coursesCache = null;
}

export async function loader({ request }: LoaderFunctionArgs) {
    if (!coursesCache) {
        coursesCache = await (await fetchCourseData(request)).json();
    }

    const url = new URL(request.url);
    const query = url.searchParams.get("q")?.toLowerCase() ?? "";

    const filtered = coursesCache?.filter((c) =>
        c.name.toLowerCase().includes(query)
    );

    return { courses: filtered };
}

export async function action({ request }: ActionFunctionArgs) {
    const enrollData = Object.fromEntries(await request.formData());
    const response = await enrollOnCourse(request, JSON.stringify(enrollData));
    return response.json();
}

export default function SearchCourse() {
    const fetcher = useFetcher<{ courses: Course[] }>();
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

    // 🔹 Reemplazamos tus tres estados por uno unificado como en el ejemplo
    const [showDialog, setShowDialog] = useState(false);
    const [dialogInfo, setDialogInfo] = useState<{
        title: string;
        message: string;
        variant: "success" | "error";
    } | null>(null);

    const data = useActionData<typeof action>();

    // Debounce search
    useEffect(() => {
        if (searchTerm.trim() === "") return;
        const timeout = setTimeout(() => {
            fetcher.load(`?q=${encodeURIComponent(searchTerm)}`);
        }, 300);
        return () => clearTimeout(timeout);
    }, [searchTerm]);

    // Handle response (mensaje de éxito o error)
    useEffect(() => {
        if (!data) return;

        const message = data?.message ?? data?.error;
        if (!message) return;

        setDialogInfo({
            title: data?.message ? "Éxito" : "Error",
            message,
            variant: data?.message ? "success" : "error",
        });
        setShowDialog(true);

        // Auto-cierre tras 3s
        const timer = setTimeout(() => setShowDialog(false), 3000);
        return () => clearTimeout(timer);
    }, [data]);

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
                                        <li
                                            key={c.id}
                                            className={`border rounded transition duration-200 cursor-pointer
                        ${
                                                selectedCourseId === c.id
                                                    ? "bg-white text-black shadow-md"
                                                    : "hover:bg-white hover:text-black hover:shadow-md"
                                            }`}
                                            onClick={() => setSelectedCourseId(c.id)}
                                        >
                                            {c.name}
                                            {selectedCourseId === c.id && (
                                                <Form method="post">
                                                    <input type="hidden" name="course_id" value={c.id} />
                                                    <input type="hidden" name="user_id" value={c.id} />
                                                    <hr />
                                                    <div className="grid grid-cols-2 p-1">
                                                        <div className="flex flex-col gap-2 mx-4">
                                                            <Label htmlFor="matriculation_key">Clave</Label>
                                                            <Input
                                                                name="matriculation_key"
                                                                type="password"
                                                                className="border p-1 rounded w-auto"
                                                                required
                                                            />
                                                        </div>
                                                        <div className="flex flex-col mt-auto mx-4">
                                                            <Button type="submit" className="ml-auto">
                                                                Matricularse
                                                            </Button>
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

            {/* 🔹 Dialog con overlay animado y estilo del ejemplo */}
            <Dialog open={showDialog} onOpenChange={setShowDialog}>
                <Portal>
                    <AnimatePresence>
                        {showDialog && (
                            <motion.div
                                key="overlay"
                                className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                onClick={() => setShowDialog(false)}
                            >
                                <motion.div
                                    className="max-w-sm w-full rounded-2xl bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))] p-6 shadow-xl"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ duration: 0.25, ease: "easeOut" }}
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <DialogHeader>
                                        <DialogTitle
                                            className={
                                                dialogInfo?.variant === "success"
                                                    ? "text-green-600"
                                                    : "text-red-600"
                                            }
                                        >
                                            {dialogInfo?.title}
                                        </DialogTitle>
                                        <DialogDescription className="text-base mt-2">
                                            {dialogInfo?.message}
                                        </DialogDescription>
                                    </DialogHeader>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </Portal>
            </Dialog>
        </div>
    );
}
