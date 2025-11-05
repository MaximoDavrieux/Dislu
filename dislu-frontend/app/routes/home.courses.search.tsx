import { LoaderFunctionArgs, ActionFunctionArgs, json } from "@remix-run/node";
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
import { fetchCourseData, fetchUserCourses } from "~/utils/course.server";
import { enrollOnCourse } from "~/utils/user.server";
import { Course } from "~/utils/types.server";
import {CardHeader} from "~/components/ui/card";

export let coursesCache: Course[] | null = null;

export async function refreshCourses() {
    coursesCache = null;
}

// ✅ loader: trae todos los cursos y filtra los que el usuario NO tiene
export async function loader({ request }: LoaderFunctionArgs) {
    const [allRes, userRes] = await Promise.all([
        fetchCourseData(request),
        fetchUserCourses(request),
    ]);

    const allCourses: Course[] = await allRes.json();
    const userCourses: { course_id: string }[] = await userRes.json();

    const enrolledIds = new Set(userCourses.map((c) => c.course_id));
    const availableCourses = allCourses.filter((c) => !enrolledIds.has(c.id));

    return json({
        courses: availableCourses,
        totalCourses: allCourses.length,
        query: "",
    });
}

export async function action({ request }: ActionFunctionArgs) {
    const enrollData = Object.fromEntries(await request.formData());
    const response = await enrollOnCourse(request, JSON.stringify(enrollData));
    return response.json();
}

export default function SearchCourse() {
    const fetcher = useFetcher<{ courses: Course[]; totalCourses: number; query: string }>();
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

    // 🔹 Cargar cursos al montar
    useEffect(() => {
        fetcher.load(`?q=`);
    }, []);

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

    // 🔹 Búsqueda en tiempo real
    useEffect(() => {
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
    const totalCourses = fetcher.data?.totalCourses ?? 0;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-baseline py-4 ml-4 mr-4">
                <div></div>
                <h1 className="text-xl font-semibold">Cursos disponibles para matricularse </h1>
            </div>

            {/* Campo de búsqueda */}
            <div className="flex justify-start px-4 mb-2">
                <Input
                    type="text"
                    className="w-[360px] rounded-md border border-[hsl(var(--border))] px-3 py-2 text-sm"
                    placeholder="Buscar cursos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* 🔹 Contador de resultados */}
            <div className="px-4 text-sm text-[hsl(var(--muted-foreground))] mb-2">
                {courses.length > 0
                    ? `Mostrando ${courses.length} de ${totalCourses} curso${
                        totalCourses === 1 ? "" : "s"
                    } disponible${totalCourses === 1 ? "" : "s"}`
                    : "No hay cursos disponibles"}
            </div>

            {/* Grilla */}
            <div
                ref={gridRef}
                className="relative grid grid-cols-1 sm:grid-cols-3 gap-4 px-4"
            >
                {courses.length > 0 ? (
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

                            {/* Footer (si seleccionada) */}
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
                        </motion.div>
                    ))
                ) : (
                    <p className="text-gray-500 px-4">No se encontraron cursos</p>
                )}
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
