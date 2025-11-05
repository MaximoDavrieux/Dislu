import { LoaderFunctionArgs, ActionFunctionArgs } from "@remix-run/node";
import { useEffect, useState, useRef } from "react";
import { Form, useFetcher, useActionData } from "@remix-run/react";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { Label } from "~/components/ui/label";
import {
    Dialog,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "~/components/ui/dialog";
import { Portal } from "@radix-ui/react-portal";
import { AnimatePresence, motion } from "framer-motion";
import { fetchCourseData } from "~/utils/course.server";
import { enrollOnCourse } from "~/utils/user.server";
import { Course } from "~/utils/types.server";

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

    const filtered =
        query.trim() === ""
            ? []
            : (coursesCache ?? []).filter((c) =>
                c.name.toLowerCase().includes(query)
            );

    return { courses: filtered, query };
}

export async function action({ request }: ActionFunctionArgs) {
    const enrollData = Object.fromEntries(await request.formData());
    const response = await enrollOnCourse(request, JSON.stringify(enrollData));
    return response.json();
}

export default function SearchCourse() {
    const fetcher = useFetcher<{ courses: Course[]; query: string }>();
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
    const [hoveredCourseId, setHoveredCourseId] = useState<string | null>(null);
    const gridRef = useRef<HTMLDivElement | null>(null);

    const [showDialog, setShowDialog] = useState(false);
    const [dialogInfo, setDialogInfo] = useState<{
        title: string;
        message: string;
        variant: "success" | "error";
    } | null>(null);

    const data = useActionData<typeof action>();

    // Click fuera = des-selecciona la tarjeta
    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (gridRef.current && !gridRef.current.contains(e.target as Node)) {
                setSelectedCourseId(null);
            }
        }
        document.addEventListener("click", handleClickOutside);
        return () => document.removeEventListener("click", handleClickOutside);
    }, []);

    // Búsqueda en tiempo real
    useEffect(() => {
        if (searchTerm.trim() === "") return;
        const timeout = setTimeout(() => {
            fetcher.load(`?q=${encodeURIComponent(searchTerm)}`);
        }, 300);
        return () => clearTimeout(timeout);
    }, [searchTerm]);

    // Mensajes de resultado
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
        const timer = setTimeout(() => setShowDialog(false), 3000);
        return () => clearTimeout(timer);
    }, [data]);

    const courses = fetcher.data?.courses ?? [];
    const query = fetcher.data?.query ?? "";

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-baseline ml-4 mr-4">
                <h1 className="text-2xl font-semibold">Buscador de cursos</h1>
            </div>

            {/* Campo de búsqueda */}
            <div className="flex justify-start px-4 mb-4">
                <Input
                    type="text"
                    className="w-[360px] rounded-md border border-[hsl(var(--border))] px-3 py-2 text-sm"
                    placeholder="Buscar cursos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Grilla */}
            <div
                ref={gridRef}
                className="relative grid grid-cols-1 sm:grid-cols-3 gap-4 px-4"
            >
                {query.trim() !== "" &&
                    (courses.length > 0 ? (
                        courses.map((course) => (
                            <motion.div
                                key={course.id}
                                className={`relative cursor-pointer rounded-xl shadow-md bg-white dark:bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))] transition-all duration-300 flex flex-col overflow-hidden ${
                                    selectedCourseId === course.id
                                        ? "ring-2 ring-primary"
                                        : "hover:shadow-lg"
                                }`}
                                onClick={() => setSelectedCourseId(course.id)}
                                onMouseEnter={() => setHoveredCourseId(course.id)}
                                onMouseLeave={() => setHoveredCourseId(null)}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                style={{ minHeight: "260px" }}
                            >
                                {/* Imagen */}
                                <div
                                    className="card-img-top h-32 bg-cover bg-center"
                                    style={{
                                        backgroundImage: `url(${
                                            course.image_url ||
                                            "https://via.placeholder.com/300x120"
                                        })`,
                                    }}
                                />

                                {/* Contenido */}
                                <div className="p-3 flex-1 flex flex-col justify-between overflow-hidden">
                                    <div>
                                        <p
                                            className="text-[hsl(var(--foreground))] font-semibold break-words"
                                            title={course.name}
                                        >
                                            {course.name}
                                        </p>
                                        {selectedCourseId !== course.id && (
                                            <p className="text-sm text-gray-500 mt-1 line-clamp-3">
                                                {course.description || "Sin descripción disponible."}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Footer solo si seleccionada */}
                                {selectedCourseId === course.id && (
                                    <div className="border-t px-3 py-2 bg-[hsl(var(--card))]">
                                        <Form
                                            method="post"
                                            onClick={(e) => e.stopPropagation()}
                                            className="grid grid-cols-2 gap-3 items-end"
                                        >
                                            <input
                                                type="hidden"
                                                name="course_id"
                                                value={course.id}
                                            />
                                            <div className="flex flex-col">
                                                <Label htmlFor="matriculation_key">
                                                    Clave
                                                </Label>
                                                <Input
                                                    name="matriculation_key"
                                                    type="password"
                                                    className="border p-1 rounded"
                                                    required
                                                />
                                            </div>
                                            <Button type="submit" className="ml-auto rounded">
                                                Matricularse
                                            </Button>
                                        </Form>
                                    </div>
                                )}

                                {/* Modal hover sobre tarjeta */}
                                {/*<AnimatePresence>
                                    {hoveredCourseId === course.id && selectedCourseId !== course.id && (
                                        <motion.div
                                            key={`hover-${course.id}`}
                                            className="absolute inset-0 z-10 flex items-center justify-center bg-black/60 backdrop-blur-sm"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            transition={{ delay: 0.7, duration: 0.15 }} // ⏱️ delay de 700 ms
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setHoveredCourseId(null);
                                                setSelectedCourseId(course.id);
                                            }}
                                        >
                                            <motion.div
                                                className="bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))] p-4 rounded-lg shadow-lg w-full h-full flex flex-col justify-center text-left border border-[hsl(var(--border))] overflow-y-auto"
                                                initial={{ scale: 0.97 }}
                                                animate={{ scale: 1 }}
                                                exit={{ scale: 0.97 }}
                                            >
                                                <p className="text-lg font-semibold mb-3 break-words">
                                                    {course.name}
                                                </p>
                                                <p className="text-sm text-muted-foreground px-2 whitespace-pre-wrap break-words">
                                                    {course.description || "Sin descripción disponible."}
                                                </p>
                                            </motion.div>
                                        </motion.div>
                                    )}
                                </AnimatePresence> */}
                            </motion.div>
                        ))
                    ) : (
                        <p className="text-gray-500 px-4">No se encontraron cursos</p>
                    ))}
            </div>

            {/* Dialog de resultado */}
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
