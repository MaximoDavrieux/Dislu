import { Form, Link, useRouteLoaderData, useActionData, redirect, useNavigation } from "@remix-run/react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import type { CourseData, Handle } from "~/routes/home.courses.$courseId";
import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { createRoadmap } from "~/utils/roadmap.server";
import { Label } from "~/components/ui/label";
// Ya no usamos Card, CardHeader, CardTitle, CardContent, CardFooter para el formulario principal
import { Loader2, AlertCircle, ArrowLeft } from "lucide-react";
import { Role } from "./types";
import {AnimatePresence, motion} from "framer-motion";
import {Spinner} from "~/components/ui/spinner";

export const handle: Handle = {
    breadcrumb: 'Crear Roadmap',
};

// =======================
// === FUNCIÓN DE ACTION ===
// =======================
export async function action({ request, params }: ActionFunctionArgs) {
    const roadmapData = Object.fromEntries(await request.formData());
    if (!roadmapData.name || !roadmapData.description) {
        return { error: { message: "Por favor, completa los campos requeridos (Nombre y Descripción)." } };
    }

    const response = await createRoadmap(request, JSON.stringify(roadmapData));
    const json = await response.json();

    if (response.ok) {
        return redirect(`../?success=${encodeURIComponent("Roadmap creado con éxito")}`);
    }
    return { error: json || { message: "Error desconocido al crear el roadmap." } };
}


// =======================
// === COMPONENTE VISTA ===
// =======================
export default function CreateRoadmapView() {
    const data = useRouteLoaderData<{ courseData: CourseData }>("routes/home.courses.$courseId");
    const actionData = useActionData<{ error?: { message: string } }>();
    const navigation = useNavigation();

    if (!data) return null;

    const { courseData } = data;

    // Manejo de roles (Se mantiene en un Card separado para el acceso denegado)
    if (courseData.student.role !== Role.PROFESSOR)
        return (
            <div className="flex justify-center items-center h-[calc(100vh-200px)]">
                <div className="text-center p-8 bg-card border border-red-500/50 rounded-xl shadow-lg">
                    <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-4" />
                    <h1 className="text-2xl font-bold text-red-500">Acceso Denegado</h1>
                    <p className="text-muted-foreground mt-2">
                        Eres un estudiante y no tienes permiso para crear un roadmap.
                    </p>
                    <Button asChild className="mt-6">
                        <Link to="..">Volver al curso</Link>
                    </Button>
                </div>
            </div>
        );

    const isSubmitting = navigation.state === 'submitting';

    return (
        // Contenedor principal: Da el espaciado lateral
        <div className="w-full max-w-4xl mx-auto px-6">

            {/* FORMULARIO: Centrado con max-w */}
            <div className="w-full max-w-lg mx-auto mt-10">

                {/* Retroalimentación de Error */}
                {actionData?.error && (
                    <div className="mb-6 flex items-center gap-2 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg dark:bg-red-900/40 dark:border-red-600 dark:text-red-300">
                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                        <p className="text-sm font-medium">{actionData.error.message}</p>
                    </div>
                )}

                <Form method="post" className="space-y-6">

                    {/* Campo Nombre */}
                    <div className="space-y-2">
                        <Label htmlFor="name">Nombre del Roadmap <span className="text-red-500">*</span></Label>
                        <Input name="name" type="text" required placeholder="Ej: Proyecto Final" />
                    </div>

                    {/* Campo Descripción */}
                    <div className="space-y-2">
                        <Label htmlFor="description">Descripción <span className="text-red-500">*</span></Label>
                        <Input name="description" type="text" required placeholder="Breve resumen del contenido..." />
                    </div>

                    {/* Campo Prompt para el Profesor */}
                    <div className="space-y-2">
                        <Label htmlFor="professor_prompt">Prompt de Generación (Opcional)</Label>
                        <Input
                            name="professor_prompt"
                            type="text"
                            placeholder="Guía a la IA en la generación de la estructura del roadmap"
                        />
                    </div>

                    {/* Campo oculto con ID del curso */}
                    <input type="hidden" name="course_id" value={courseData.id} />

                    {/* ⭐ BOTONES AGRUPADOS al final del formulario */}
                    <div className="flex justify-center gap-4 pt-8">
                        {/* Botón de Cancelar */}
                        <Button asChild variant="outline" className="text-base px-5 py-3 hover:shadow-md bg-muted/40 dark:bg-muted/20 shadow-sm">
                            <Link to="..">
                                Cancelar
                            </Link>
                        </Button>

                        {/* Botón de Submit */}
                        <Button
                            type="submit"
                            name="intent"
                            value="create"
                            className="w-[180px] rounded"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Generando...
                                </>
                            ) : (
                                'Crear Roadmap'
                            )}
                        </Button>
                    </div>
                </Form>
            </div>
            <AnimatePresence>
                {isSubmitting && (
                    <motion.div
                        key="overlay"
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        <motion.div
                            className="flex flex-col items-center gap-4"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                        >
                            <Spinner
                                variant="circle-filled"
                                size={48}
                                className="text-white"
                            />
                            <p className="text-white font-semibold">
                                {navigation.state === "submitting"
                                    ? "Generando Roadmap..."
                                    : "Cargando..."}
                            </p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};