import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { Form, useActionData, useLoaderData, Link, useNavigation } from "@remix-run/react";
import { useState, useEffect, useRef } from "react";
import { createCourse } from "~/utils/course.server";
import { CardContent, CardHeader } from "~/components/ui/card";
import { Label } from "~/components/ui/label";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { InstitutionData, UserData } from "~/utils/types.server";
import { fetchInstitutions } from "~/utils/institution.server";
import { fetchUsers } from "~/utils/user.server"; // 🔹 función nueva para traer usuarios
import { Checkbox } from "~/components/ui/checkbox";
import { refreshCourses } from "./home.courses.search";
import { motion, AnimatePresence } from "framer-motion";
import { Portal } from "@radix-ui/react-portal";
import { Spinner } from "~/components/ui/spinner";
import {
    Dropzone,
    DropzoneContent,
    DropzoneEmptyState,
} from "~/components/ui/dropzone/file-upload";
import { X } from "lucide-react";

export async function loader({ request }: LoaderFunctionArgs) {
    const [institutionsData, usersData] = await Promise.all([
        (await fetchInstitutions(request)).json(),
        (await fetchUsers(request)),//.json(), // 🔹 nueva carga de usuarios
    ]);
    return { institutionsData, usersData };
}

export const action = async ({ request }: ActionFunctionArgs) => {
    const formData = await request.formData();
    const result = await createCourse(request, formData);
    return result;
};

export default function Create() {
    const { institutionsData, usersData } = useLoaderData<{
        institutionsData: InstitutionData[];
        usersData: UserData[];
    }>();
    const data = useActionData<typeof action>();
    const navigation = useNavigation();
    const isSubmitting = navigation.state === "submitting";

    const institutionId = institutionsData[0]?.id || "";

    const [showDialog, setShowDialog] = useState(false);
    const [dialogInfo, setDialogInfo] = useState<{
        title: string;
        message: string;
        variant: "success" | "error";
    } | null>(null);

    const [file, setFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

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

        if (data?.message) refreshCourses();

        const timer = setTimeout(() => setShowDialog(false), 2500);
        return () => clearTimeout(timer);
    }, [data]);

    const handleDrop = (newFiles: File[]) => {
        const img = newFiles[0];
        setFile(img);

        if (fileInputRef.current) {
            const dt = new DataTransfer();
            dt.items.add(img);
            fileInputRef.current.files = dt.files;
        }
    };

    const handleRemove = () => {
        setFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    return (
        <div className="flex flex-col min-h-svh w-full p-6 md:p-10">
            {/* Label general arriba, centrado respecto a las dos columnas */}
            <div className="flex justify-center mb-8">
                <Label className="text-base font-medium">
                    Completá todos los datos de tu curso
                </Label>
            </div>

            {/* Layout en 2 columnas alineadas verticalmente */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 w-full max-w-5xl mx-auto items-center">
                {/* Columna izquierda: formulario */}
                <div className="w-full max-w-sm mx-auto">
                    <CardHeader />

                    <CardContent>
                        <Form id="create-course-form" method="post" encType="multipart/form-data" className="flex flex-col gap-6">
                            <div className="grid gap-2">
                                <Label htmlFor="name">Nombre del curso:</Label>
                                <Input name="name" type="text" placeholder="Introducción a ..." required />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="description">Descripción:</Label>
                                <Input
                                    name="description"
                                    type="text"
                                    placeholder="Breve descripción del curso..."
                                    required
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="matriculation_key">Clave:</Label>
                                <Input
                                    name="matriculation_key"
                                    type="password"
                                    placeholder="12345..."
                                    required
                                />
                            </div>

                            {/* 🔹 Nuevo campo: dropdown de usuarios */}
                            <div className="grid gap-2">
                                <Label htmlFor="user_id">Seleccioná un usuario:</Label>
                                <select
                                    name="user_id"
                                    id="user_id"
                                    className="border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                >
                                    <option value="">Seleccionar usuario...</option>
                                    {usersData.map((user) => (
                                        <option key={user.id} value={user.id}>
                                            {user.name || user.email}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <input type="hidden" name="institution_id" value={institutionId} />

                            <div className="flex items-start gap-3">
                                <Checkbox
                                    id="is_self_enrollment_allowed"
                                    name="is_self_enrollment_allowed"
                                    defaultChecked
                                />
                                <Label htmlFor="is_self_enrollment_allowed">Auto-matriculación</Label>
                            </div>

                            {/* Campo oculto de imagen */}
                            <input
                                ref={fileInputRef}
                                type="file"
                                name="image"
                                accept="image/*"
                                hidden
                                required
                            />
                        </Form>
                    </CardContent>
                </div>

                {/* Columna derecha: upload de imagen */}
                <div className="flex flex-col items-center justify-center gap-4">
                    <Label className="text-base font-medium mb-2">Imagen del curso</Label>
                    <Label className="text-sm font-medium mb-2">
                        Los alumnos verán la imagen del curso al visitarlo
                    </Label>

                    <Dropzone
                        accept={{ "image/*": [] }}
                        maxFiles={1}
                        maxSize={5 * 1024 * 1024}
                        onDrop={handleDrop}
                        onError={console.error}
                        src={file ? [file] : []}
                        className="rounded-lg border-2 border-dashed border-gray-300 p-6 h-40 flex items-center justify-center text-center"
                    >
                        <DropzoneEmptyState />
                        <DropzoneContent />
                    </Dropzone>

                    {file && (
                        <div className="relative h-40 mt-2">
                            <img
                                src={URL.createObjectURL(file)}
                                alt="Preview"
                                className="w-full h-full object-cover rounded-lg border"
                            />
                            <button
                                type="button"
                                onClick={handleRemove}
                                className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-1"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Botones centrados respecto a las 2 columnas */}
            <div className="flex justify-center mt-10 gap-6">
                <Button
                    type="submit"
                    form="create-course-form"
                    className="px-6 py-2 text-base flex items-center justify-center gap-2 bg-blue-500 text-white rounded"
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
