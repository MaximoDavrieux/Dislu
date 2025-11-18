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
import {BadgeCheck, BadgeX, X} from "lucide-react";

export let coursesCache: Course[] | null = null;
export async function refreshCourses() {
    coursesCache = null;
}

// ✅ loader: trae todos los cursos, filtra los que el usuario NO tiene, y APLICA EL FILTRO DE BÚSQUEDA
export async function loader({ request }: LoaderFunctionArgs) {
    const url = new URL(request.url);
    // Usamos 'q' o 'searchTerm' del formulario, si existe, o de los parámetros de URL.
    const query = url.searchParams.get("q") || "";

    const [allRes, userRes] = await Promise.all([
        fetchCourseData(request),
        fetchUserCourses(request),
    ]);

    const allCourses: Course[] = await allRes.json();
    const userCourses: { course_id: string }[] = await userRes.json();

    const enrolledIds = new Set(userCourses.map((c) => c.course_id));

    let availableCourses = allCourses.filter((c) => !enrolledIds.has(c.id));

    // ⬅️ Filtrar por término de búsqueda (case-insensitive)
    if (query) {
        const q = query.toLowerCase();
        availableCourses = availableCourses.filter(
            (c) =>
                c.name.toLowerCase().includes(q) ||
                (c.description ?? "").toLowerCase().includes(q)
        );
    }

    return json({
        courses: availableCourses,
        totalCourses: allCourses.length,
        query: query,
    });
}

import { redirect, json } from "@remix-run/node";

export async function action({ request }: ActionFunctionArgs) {
    const formData = Object.fromEntries(await request.formData());
    const response = await enrollOnCourse(request, JSON.stringify(formData));
    const result = await response.json();

    // 🔥 Agregar manualmente el course_id a la respuesta
    return json({
        ...result,
        course_id: formData.course_id
    });
}


export default function SearchCourse() {
    // Definimos el fetcher con el método GET para la búsqueda.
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

        // ⬅️ Si es ÉXITO → mostrar el mensaje 2.5s y luego redirigir
        if (data?.message) {
            setTimeout(() => {
                window.location.href = `/home/courses/${data.course_id}`;
            }, 2500);
        }

        // Si es error, solo cerramos el mensaje
        const timer = setTimeout(() => setShowDialog(false), 3000);
        return () => clearTimeout(timer);

    }, [data]);


    // Cargar cursos al montar (usando el índice para asegurar la ruta)
    useEffect(() => {
        fetcher.load(`?index&q=${encodeURIComponent(fetcher.data?.query || "")}`);
    }, []);

    // Búsqueda en tiempo real (con debounce)
    useEffect(() => {
        const timeout = setTimeout(() => {
            // ⬅️ Usamos fetcher.submit para enviar el término de búsqueda al loader.
            // Esto asegura que el loader se re-ejecute con el query string actualizado.
            fetcher.submit({ q: searchTerm }, { method: "GET" });
        }, 300);
        return () => clearTimeout(timeout);
    }, [searchTerm]);

    // Sincronizar el searchTerm local con el valor del fetcher
    useEffect(() => {
        if (fetcher.data && fetcher.data.query !== searchTerm) {
            setSearchTerm(fetcher.data.query);
        }
    }, [fetcher.data?.query]);

    // Mostrar resultados de acción (éxito / error)
    useEffect(() => {
        if (!data) return;

        // CERRAR EL MODAL APENAS LLEGUE LA RESPUESTA DEL ACTION
        setSelectedCourse(null);

        const message = data?.message ?? data?.error;
        if (!message) return;

        setDialogInfo({
            title: data?.message ? "Éxito" : "Error",
            message: data?.message ? "Usuario matriculado con exito" : "Clave de matriculacion incorrecta",
            variant: data?.message ? "success" : "error",
        });
        setShowDialog(true);
        const timer = setTimeout(() => setShowDialog(false), 3000);
        return () => clearTimeout(timer);
    }, [data]);

    const courses = fetcher.data?.courses ?? [];
    for (const course of courses){
        if (!course.image_link || course.image_link === "default"){
            const randomId = Math.floor(Math.random() * 220) + 1;
            course.image_link = `https://picsum.photos/id/${randomId}/900/600`;

        }
    }
    const totalCourses = fetcher.data?.totalCourses ?? 0;

    return (
        <div className="flex flex-col gap-4 px-6 mx-12 py-4 md:gap-6 md:py-6">

            {/* Header */}
            <div className={`flex flex-row justify-between my-4 py-2 border-b border-[hsl(var(--border))]`}>
                <h2 className={"text-4xl font-bold text-[hsl(var(--foreground))] inline tracking-tight"}>Todos los Cursos</h2>
            </div>

            {/* Campo de búsqueda */}
            <div className="flex justify-start px-4 md:px-6">
                <Input
                    type="text"
                    className="w-full max-w-[280px] rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--input))] text-[hsl(var(--foreground))] focus:ring-2 focus:ring-[hsl(var(--primary))]"
                    placeholder="Buscar curso..."
                    // ⬅️ FIX DE TIPOGRAFÍA: Corregido a e.target.value
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Contador */}
            <div className="px-4 md:px-6 text-base font-medium text-[hsl(var(--muted-foreground))] mb-2">
                {courses.length > 0
                    ? `Mostrando ${courses.length} curso${
                        courses.length === 1 ? "" : "s"
                    } disponible${courses.length === 1 ? "" : "s"}`
                    : "No hay cursos disponibles"}
            </div>

            {/* Grilla */}
            <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 px-4 md:px-6">
                {courses.length > 0 ? (
                    courses.map((course) => (
                        <motion.div
                            key={course.id}
                            className="relative cursor-pointer rounded-xl shadow-md dark:shadow-xl bg-white dark:bg-[hsl(var(--card))] hover:scale-[1.03] hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group"
                            onClick={() => setSelectedCourse(course)}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                        >
                            <div
                                className="card-img-top h-36 bg-cover bg-center transition-transform duration-500 group-hover:scale-[1.05]"
                                style={{
                                    backgroundImage: `url(${
                                        course.image_link})`,
                                }}
                            />
                            <div className="p-4 flex-1 flex flex-col justify-between overflow-hidden">
                                <div>
                                    <p
                                        className="text-lg text-[hsl(var(--foreground))] font-bold break-words leading-snug"
                                        title={course.name}
                                    >
                                        {course.name}
                                    </p>
                                    <p className="text-sm text-[hsl(var(--muted-foreground))] mt-2 line-clamp-3">
                                        {course.description || "Sin descripción disponible."}
                                    </p>
                                </div>
                                <div className="border-t border-[hsl(var(--border))] mt-4 pt-3 flex justify-end">
                                    {course.is_self_enrollment_allowed ? (
                                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-100 text-[hsl(var(--secondary-foreground))] shadow-md">
                                        Abierto
                                    </span>) : (
                                        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-red-100 text-[hsl(var(--secondary-foreground))] shadow-md">
                                        Cerrado
                                    </span>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    ))
                ) : (
                    <p className="text-[hsl(var(--muted-foreground))] px-4 md:px-6">No se encontraron cursos</p>
                )}
            </div>

            {/* ✅ MODAL de Matrícula */}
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
                                    className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))] border border-[hsl(var(--border))] shadow-2xl"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    {/* Imagen superior */}
                                    <div
                                        className="h-48 w-full bg-cover bg-center rounded-t-2xl relative"
                                        style={{
                                            backgroundImage: `url(${
                                                selectedCourse.image_link})`,
                                        }}
                                    >
                                        <div className="absolute inset-0 bg-black/30"></div>
                                        <button
                                            onClick={() => setSelectedCourse(null)}
                                            className="absolute top-4 right-4 text-white hover:text-gray-200 transition-colors bg-black/60 p-2 rounded-full z-10"
                                            aria-label="Cerrar"
                                        >
                                            <X className="h-5 w-5" />
                                        </button>
                                    </div>

                                    {/* Contenido */}
                                    <div className="p-6 space-y-6">
                                        <DialogHeader className={"border-b pb-4 border-[hsl(var(--border))]"}>
                                            <DialogTitle className="text-2xl font-bold text-[hsl(var(--foreground))]">
                                                {selectedCourse.name}
                                            </DialogTitle>
                                            <DialogDescription className="text-sm text-[hsl(var(--muted-foreground))]">
                                                {selectedCourse.description || "Sin descripción disponible."}
                                            </DialogDescription>
                                        </DialogHeader>
                                        {selectedCourse.is_self_enrollment_allowed ? (
                                        <Form
                                            method="post"
                                            onClick={(e) => e.stopPropagation()}
                                            className="flex flex-col"
                                        >
                                            <input
                                                type="hidden"
                                                name="course_id"
                                                value={selectedCourse.id}
                                            />
                                            <div className={"flex flex-row justify-between"}>
                                            <div className="flex flex-col gap-1 w-full">
                                                <Label htmlFor="matriculation_key">Clave de matriculación</Label>
                                                <Input
                                                    name="matriculation_key"
                                                    type="text"
                                                    className="border border-[hsl(var(--border))] bg-[hsl(var(--input))] p-2 rounded-lg"
                                                    required
                                                />
                                            </div>
                                            {/* 🚨 FIX 1: Botón Matricularse con hover forzado para evitar el blanco ilegible en modo claro */}
                                            <Button
                                                type="submit"
                                                className="rounded self-end mt-2 group transition-colors duration-200
                                                           bg-[hsl(var(--primary))]
                                                           text-[hsl(var(--primary-foreground))]
                                                           group-hover:!bg-blue-700
                                                           dark:group-hover:bg-[hsl(var(--primary-dark))]"
                                            >
                                                Matricularse
                                            </Button>
                                            </div>
                                        </Form>) : <p className={"text-sm text-[hsl(var(--muted-foreground))] text-end"}>Auto-Matriculación no habilitada, contáctese con la institución o el profesor de este curso para ser matriculado</p>}
                                    </div>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </Portal>
            </Dialog>

            {/* Dialog de resultado (Sin cambios) */}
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
                                    <div className={"flex justify-center align-middle w-full mb-4"}>
                                        {dialogInfo?.variant === "success" ? (
                                            <BadgeCheck color="#16a34a" size={80}/>) : (<BadgeX color="#dc2626" size={80}/>)}
                                    </div>
                                    <DialogHeader>
                                        <DialogTitle
                                            className={`flex justify-center
                                                ${dialogInfo?.variant === "success"
                                                    ? "text-green-600"
                                                    : "text-red-600"}`
                                            }
                                        >
                                            {dialogInfo?.title}
                                        </DialogTitle>
                                        <DialogDescription className="flex justify-center text-base mt-2">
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
