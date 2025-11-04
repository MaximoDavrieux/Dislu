import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { Form, useActionData, useLoaderData, Link, useNavigation } from "@remix-run/react";
import { useState, useEffect } from "react";
import { createCourse } from "~/utils/course.server";
import { CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Label } from "~/components/ui/label";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { InstitutionData } from "~/utils/types.server";
import { fetchInstitutions } from "~/utils/institution.server";
import { Checkbox } from "~/components/ui/checkbox";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    SelectGroup,
    SelectLabel
} from "~/components/ui/select";
import { refreshCourses } from "./home.courses.search"; // ✅ Import necesario
import { motion, AnimatePresence } from "framer-motion";
import { Portal } from "@radix-ui/react-portal";
import { Spinner } from "~/components/ui/spinner";

export async function loader({ request }: LoaderFunctionArgs) {
    const institutionsData: InstitutionData[] = await (await fetchInstitutions(request)).json();
    return { institutionsData };
}

export const action = async ({ request }: ActionFunctionArgs) => {
    const formData = await request.formData();
    const body = JSON.stringify(Object.fromEntries(formData));

    const result = await createCourse(request, body);
    console.log("Returning from action:", result);
    return result;
};

export default function Create() {
    const { institutionsData } = useLoaderData<{ institutionsData: InstitutionData[] }>();
    const data = useActionData<typeof action>();
    const navigation = useNavigation();
    const isSubmitting = navigation.state === "submitting";

    const [institution, setInstitution] = useState<string>(() => institutionsData[0]?.id || "");
    const [showDialog, setShowDialog] = useState(false);
    const [dialogInfo, setDialogInfo] = useState<{
        title: string;
        message: string;
        variant: "success" | "error";
    } | null>(null);

    // ✅ Refresca la caché del buscador si se crea un curso correctamente
    useEffect(() => {
        if (!data) return;
        const message = data?.message ?? data?.error;
        if (!message) return;

        setDialogInfo({
            title: data?.message ? "Curso creado" : "Error",
            message,
            variant: data?.message ? "success" : "error",
        });
        setShowDialog(true);

        // 🔹 Si el curso se creó correctamente, limpiar cache
        if (data?.message) {
            refreshCourses();
        }

        const timer = setTimeout(() => setShowDialog(false), 2500);
        return () => clearTimeout(timer);
    }, [data]);

    console.log("----------------------------------------------------");
    console.log("data: ", data);

    return (
        <div className="flex flex-col min-h-svh w-full p-6 md:p-10">
            {/* Controles superiores */}
            <div className="flex justify-end w-full mb-4">
                <div className="flex items-center gap-2 bg-muted/40 dark:bg-muted/20 rounded px-3 py-2 shadow-sm">
                    <Button
                        asChild
                        variant="ghost"
                        className="text-base px-4 py-2 rounded"
                    >
                        <Link to="..">Volver</Link>
                    </Button>

                    {/* 🔹 Botón de submit vinculado al formulario principal */}
                    <Button
                        type="submit"
                        form="create-course-form"
                        className="text-base px-4 py-2 rounded flex items-center justify-center gap-2 bg-blue-500 text-white"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <>
                                <Spinner size={20} variant="circle-filled" />
                                Creando...
                            </>
                        ) : (
                            "Crear"
                        )}
                    </Button>
                </div>
            </div>

            {/* Card con formulario */}
            <div className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle className="text-2xl">Crear curso</CardTitle>
                    <CardDescription>Completá todos los datos de tu curso</CardDescription>
                </CardHeader>

                <CardContent>
                    {/* 🔹 Form principal con todos los campos */}
                    <Form id="create-course-form" method="post">
                        <div className="flex flex-col gap-6">
                            <div className="grid gap-2">
                                <Label htmlFor="name">Nombre del curso:</Label>
                                <Input
                                    name="name"
                                    type="text"
                                    className="border p-1 rounded"
                                    placeholder="Introducción a ..."
                                    required
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="description">Descripción:</Label>
                                <Input
                                    name="description"
                                    type="text"
                                    className="border p-1 rounded"
                                    placeholder="Breve descripción del curso..."
                                    required
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="matriculation_key">Clave:</Label>
                                <Input
                                    name="matriculation_key"
                                    type="password"
                                    className="border p-1 rounded"
                                    placeholder="12345..."
                                    required
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="institution_id">Institución:</Label>
                                <Select
                                    value={institution}
                                    onValueChange={setInstitution}
                                    required
                                >
                                    <SelectTrigger
                                        id="institution"
                                        name="institution_id"
                                        className="border p-1 rounded"
                                    >
                                        <SelectValue placeholder="Seleccionar institución" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-white dark:bg-gray-900 border rounded shadow-md">
                                        <SelectGroup>
                                            <SelectLabel>Institutos</SelectLabel>
                                            {institutionsData.map((inst) => (
                                                <SelectItem key={inst.id} value={inst.id}>
                                                    {inst.name}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex items-start gap-3">
                                <Checkbox
                                    id="is_self_enrollment_allowed"
                                    name="is_self_enrollment_allowed"
                                    defaultChecked
                                />
                                <div className="grid gap-2">
                                    <Label htmlFor="is_self_enrollment_allowed">
                                        Auto-matriculación
                                    </Label>
                                </div>
                            </div>
                        </div>
                    </Form>
                </CardContent>
            </div>

            {/* Overlay animado */}
            <AnimatePresence>
                {showDialog && (
                    <Portal>
                        <motion.div
                            key="dialog-overlay"
                            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            onClick={() => setShowDialog(false)}
                        >
                            <motion.div
                                key="dialog-content"
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.9, opacity: 0 }}
                                transition={{ duration: 0.25 }}
                                className="relative bg-[hsl(var(--card))] dark:bg-neutral-900 text-[hsl(var(--card-foreground))] rounded-2xl shadow-xl p-6 w-full max-w-sm text-center border border-[hsl(var(--border))]"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <h2
                                    className={`text-xl font-semibold mb-2 ${
                                        dialogInfo?.variant === "success" ? "text-green-600" : "text-red-600"
                                    }`}
                                >
                                    {dialogInfo?.title}
                                </h2>
                                <p className="text-base">{dialogInfo?.message}</p>
                            </motion.div>
                        </motion.div>
                    </Portal>
                )}
            </AnimatePresence>
        </div>
    );
}
