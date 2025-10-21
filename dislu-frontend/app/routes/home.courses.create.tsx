import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { Form, useActionData, useLoaderData } from "@remix-run/react";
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
import { refreshCourses } from "./home.courses.search";
import { Dialog, DialogHeader, DialogTitle, DialogDescription } from "~/components/ui/dialog";
import { motion, AnimatePresence } from "framer-motion";
import { Portal } from "@radix-ui/react-portal";

export async function loader({ request }: LoaderFunctionArgs) {
    const institutionsData: InstitutionData[] = await (await fetchInstitutions(request)).json();
    return { institutionsData };
}

export async function action({ request }: ActionFunctionArgs) {
    const courseData = Object.fromEntries(await request.formData());
    const response = await createCourse(request, JSON.stringify(courseData));
    refreshCourses();
    return await response.json();
}

export default function Create() {
    const { institutionsData } = useLoaderData<{ institutionsData: InstitutionData[] }>();
    const data = useActionData<typeof action>();
    const [institution, setInstitution] = useState<string>(() => institutionsData[0]?.id || "");

    const [showDialog, setShowDialog] = useState(false);
    const [dialogInfo, setDialogInfo] = useState<{
        title: string;
        message: string;
        variant: "success" | "error";
    } | null>(null);

    // Mostrar modal cuando hay respuesta del servidor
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

        // Cerrar automáticamente después de 2.5s
        const timer = setTimeout(() => setShowDialog(false), 2500);
        return () => clearTimeout(timer);
    }, [data]);

    return (
        <div className="flex min-h-svh w-full p-6 md:p-10">
            <div className="w-full max-w-sm">
                <CardHeader>
                    <div>
                        <CardTitle className="text-2xl">Crear curso</CardTitle>
                    </div>
                    <CardDescription>Completá todos los datos de tu curso</CardDescription>
                </CardHeader>

                <CardContent>
                    <Form method="post">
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
                                <Select value={institution} onValueChange={setInstitution} required>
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
                                <input type="hidden" name="institution_id" value={institution} />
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

                            <div className="grid gap-6">
                                <Button
                                    type="submit"
                                    variant="outline"
                                    className="bg-blue-500 text-white px-3 py-1 rounded"
                                >
                                    Crear
                                </Button>
                            </div>
                        </div>
                    </Form>
                </CardContent>
            </div>

            {/* 🔹 Dialog con overlay animado */}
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
                                    transition={{ duration: 0.25, ease: 'easeOut' }}
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <DialogHeader>
                                        <DialogTitle
                                            className={
                                                dialogInfo?.variant === 'success'
                                                    ? 'text-green-600'
                                                    : 'text-red-600'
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
