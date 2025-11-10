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
import { X } from "lucide-react";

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
    const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
    const [showDialog, setShowDialog] = useState(false);
    const [dialogInfo, setDialogInfo] = useState<{
        title: string;
        message: string;
        variant: "success" | "error";
    } | null>(null);
    const data = useActionData<typeof action>();

    // Cargar cursos al montar
    useEffect(() => {
        fetcher.load(`?q=`);
    }, []);

    // Búsqueda en tiempo real
    useEffect(() => {
        const timeout = setTimeout(() => {
            fetcher.load(`?q=${encodeURIComponent(searchTerm)}`);
        }, 300);
        return () => clearTimeout(timeout);
    }, [searchTerm]);

    // Mostrar resultados de acción (éxito / error)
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
    for (const course of courses){
        if (!course.image_link || course.image_link === "default"){
            const randomId = Math.floor(Math.random() * 1000) + 1;
            course.image_link = `https://picsum.photos/id/${randomId}/1200/800`;
        }
    }
    const totalCourses = fetcher.data?.totalCourses ?? 0;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-baseline py-4 ml-4 mr-4">
                <h1 className="text-xl font-semibold">Cursos disponibles para matricularse</h1>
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

            {/* Contador */}
            <div className="px-4 text-sm text-[hsl(var(--muted-foreground))] mb-2">
                {courses.length > 0
                    ? `Mostrando ${courses.length} de ${totalCourses} curso${
                        totalCourses === 1 ? "" : "s"
                    } disponible${totalCourses === 1 ? "" : "s"}`
                    : "No hay cursos disponibles"}
            </div>

            {/* Grilla */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 px-4">
                {courses.length > 0 ? (
                    courses.map((course) => (
                        <motion.div
                            key={course.id}
                            className="relative cursor-pointer rounded-xl border border-[hsl(var(--border))] shadow-sm bg-white dark:bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))] hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden"
                            onClick={() => setSelectedCourse(course)}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            style={{ minHeight: "260px" }}
                        >
                            <div
                                className="card-img-top h-32 bg-cover bg-center"
                                style={{
                                    backgroundImage: `url(${
                                        course.image_link})`,
                                }}
                            />
                            <div className="p-3 flex-1 flex flex-col justify-between overflow-hidden">
                                <div>
                                    <p
                                        className="text-[hsl(var(--foreground))] font-semibold break-words"
                                        title={course.name}
                                    >
                                        {course.name}
                                    </p>
                                    <p className="text-sm text-gray-500 mt-1 line-clamp-3">
                                        {course.description || "Sin descripción disponible."}
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    ))
                ) : (
                    <p className="text-gray-500 px-4">No se encontraron cursos</p>
                )}
            </div>

            {/* ✅ MODAL con imagen del curso arriba */}
            <Dialog open={!!selectedCourse} onOpenChange={() => setSelectedCourse(null)}>
                <Portal>
                    <AnimatePresence>
                        {selectedCourse && (
                            <motion.div
                                className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/50"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                onClick={() => setSelectedCourse(null)}
                            >
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ duration: 0.25, ease: "easeOut" }}
                                    className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))] border border-[hsl(var(--border))] shadow-xl"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    {/* Imagen superior */}
                                    <div
                                        className="h-48 w-full bg-cover bg-center rounded-t-2xl"
                                        style={{
                                            backgroundImage: `url(${
                                                selectedCourse.image_link})`,
                                        }}
                                    >
                                        <button
                                            onClick={() => setSelectedCourse(null)}
                                            className="absolute top-4 right-4 text-white hover:text-gray-200 transition-colors bg-black/40 p-1 rounded-full"
                                        >
                                            <X className="h-5 w-5" />
                                        </button>
                                    </div>

                                    {/* Contenido */}
                                    <div className="p-6 space-y-6">
                                        <DialogHeader>
                                            <DialogTitle className="text-2xl font-bold text-[hsl(var(--foreground))]">
                                                {selectedCourse.name}
                                            </DialogTitle>
                                            <DialogDescription className="text-sm text-[hsl(var(--muted-foreground))]">
                                                {selectedCourse.description || "Sin descripción disponible."}
                                            </DialogDescription>
                                        </DialogHeader>

                                        <Form
                                            method="post"
                                            onClick={(e) => e.stopPropagation()}
                                            className="flex flex-col gap-4 pt-2"
                                        >
                                            <input
                                                type="hidden"
                                                name="course_id"
                                                value={selectedCourse.id}
                                            />
                                            <div className="flex flex-col gap-1">
                                                <Label htmlFor="matriculation_key">Clave de matriculación</Label>
                                                <Input
                                                    name="matriculation_key"
                                                    type="password"
                                                    className="border p-2 rounded"
                                                    required
                                                />
                                            </div>
                                            <Button type="submit" className="self-end mt-2 rounded">
                                                Matricularse
                                            </Button>
                                        </Form>
                                    </div>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </Portal>
            </Dialog>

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
