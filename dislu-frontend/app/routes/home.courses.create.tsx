import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { Form, useActionData, useLoaderData, Link, useNavigation, useRouteLoaderData, useRouteError } from "@remix-run/react";
import { useState, useEffect, useRef, ChangeEvent } from "react";
import { createCourse } from "~/utils/course.server";
import { CardContent, CardHeader } from "~/components/ui/card";
import { Label } from "~/components/ui/label";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { InstitutionData, UserData } from "~/utils/types.server";
import { fetchInstitutions, fetchInstitutionUsers } from "~/utils/institution.server";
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "~/components/ui/select";
import { Textarea } from "~/components/ui/textarea";
import {BadgeCheck, BadgeX, X } from "lucide-react";
import { ErrorScreen } from "~/components/error-screen";

// --- Loader y Action (Sin cambios) ---

export async function loader({ request }: LoaderFunctionArgs) {
    const institutionsData = await (await fetchInstitutions(request)).json();
    const institutionId = institutionsData[0]?.id || "";

    // Traemos todos los usuarios (ya filtrados por backend según sesión)
    const res = await fetchInstitutionUsers(request);

    const allUsers: UserData[] = await res.json();
    if (!res.ok) throw { response_data: { "error": "No tienes autorización para administrar esta institución" }, status: res.status };

    // Filtramos solo los de la institución seleccionada
    const usersData = allUsers.filter(user => user.institution_id === institutionId);

    return { institutionsData, usersData };
}

export function ErrorBoundary() {
    const caught = useRouteError();
    return ErrorScreen({ caught });
}

export const action = async ({ request }: ActionFunctionArgs) => {
    const formData = await request.formData();
    const response = await createCourse(request, formData);
    return await response.json();

};

// --- Componente principal ---

export default function Create() {
    const { usersData } = useLoaderData<{
        institutionsData: InstitutionData[];
        usersData: UserData[];
    }>();

    const data = useActionData<typeof action>();
    const navigation = useNavigation();
    const isSubmitting = navigation.state === "submitting";

    const [showDialog, setShowDialog] = useState(false);
    const [dialogInfo, setDialogInfo] = useState<{
        title: string;
        message: string;
        variant: "success" | "error";
    } | null>(null);

    const [file, setFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const [descriptionText, setDescriptionText] = useState("");
    const MAX_CHARS = 255;
    const [isSelfEnrollmentAllowed, setIsSelfEnrollmentAllowed] = useState(true);

    useEffect(() => {
        if (!data) return;
        const message = data?.message ?? data?.error;
        if (!message) return;

        setDialogInfo({
            title: data?.message ? "Exito" : "Error",
            message,
            variant: data?.message ? "success" : "error",
        });
        setShowDialog(true);

        if (data?.message) {
            refreshCourses();

            // ✨ CÓDIGO PARA RESETEAR EL FORMULARIO Y EL ESTADO ✨
            // 1. Resetear el estado de la imagen
            handleRemove();

            // 2. Resetear el estado de la descripción
            setDescriptionText("");

            // 3. Resetear el formulario DOM (para campos de texto, select, etc.)
            const form = document.getElementById("create-course-form") as HTMLFormElement;
            if (form) {
                form.reset();
            }
            // 4. Asegurarse de que el switch de auto-matriculación vuelva al valor inicial
            setIsSelfEnrollmentAllowed(true);
        }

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

    const handleDescriptionChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
        const text = event.target.value;
        if (text.length <= MAX_CHARS) {
            setDescriptionText(text);
        }
    };

    return (
        <div className="flex flex-col min-h-svh px-6 mx-12 py-4">
            {/* Título principal mejorado */}
            <div className={`flex flex-row justify-between mt-4 mb-8 py-2 border-b border-[hsl(var(--border))]`}>
                <h2 className={"text-4xl font-bold text-[hsl(var(--foreground))] inline tracking-tight"}>Crear Curso</h2>
            </div>

            {/* Layout en 2 columnas alineadas verticalmente */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 w-full max-w-5xl mx-auto">
                {/* Columna izquierda: formulario (Sin cambios en esta sección) */}
                <div className="w-full max-w-lg mx-auto md:max-w-none">
                   <CardContent className="p-0">
                        <Form id="create-course-form" method="post" encType={file ? "multipart/form-data" : undefined} className="flex flex-col gap-6">
                            <div className="grid gap-2">
                                <Label htmlFor="name">Nombre del curso <span className="text-red-500">*</span></Label>
                                <Input name="name" type="text" placeholder="Introducción a..." required className="rounded" />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="description">Descripción <span className="text-red-500">*</span></Label>
                                <div className="relative">
                                    <Textarea
                                        name="description"
                                        placeholder="Breve descripción del curso (máx. 255 caracteres)..."
                                        required
                                        maxLength={MAX_CHARS}
                                        onChange={handleDescriptionChange}
                                        value={descriptionText}
                                        rows={4}
                                        className="resize-none pr-14 rounded"
                                    />
                                    <span className="absolute bottom-2 right-2 text-xs text-gray-500 dark:text-gray-400">
                                        ({descriptionText.length}/{MAX_CHARS})
                                    </span>
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="professor_id">Profesor de este curso <span className="text-red-500">*</span></Label>
                                <Select name="professor_id" required>
                                    <SelectTrigger className="rounded">
                                        <SelectValue placeholder="Seleccionar profesor..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {usersData.map((user) => (
                                            <SelectItem key={user.id} value={user.id}>
                                                {`${user.name} ${user.surname} - ${user.email}`}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex items-center gap-3 mt-2">
                                <Checkbox
                                    id="is_self_enrollment_allowed"
                                    name="is_self_enrollment_allowed"
                                    checked={isSelfEnrollmentAllowed}
                                    onCheckedChange={(checked) => {
                                        setIsSelfEnrollmentAllowed(!!checked);
                                    }}
                                    className="rounded"
                                    value="true"
                                />
                                <Label htmlFor="is_self_enrollment_allowed" className="cursor-pointer select-none">
                                    Habilitar Auto-Matriculación
                                </Label>
                            </div>

                            <AnimatePresence>
                                {isSelfEnrollmentAllowed && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: "auto" }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{ duration: 0.2 }}
                                        className="grid gap-2 overflow-hidden"
                                    >
                                        <Label htmlFor="matriculation_key">Clave de Matrícula <span className="text-red-500">*</span></Label>
                                        <Input
                                            name="matriculation_key"
                                            type="text"
                                            placeholder="Ingresa una clave única (ej. CURSO2025)"
                                            required={isSelfEnrollmentAllowed}
                                            autoComplete="off"
                                            className="rounded"
                                        />
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            Los alumnos usarán esta clave para inscribirse al curso
                                        </p>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <input
                                ref={fileInputRef}
                                type="file"
                                name="image"
                                accept="image/*"
                                hidden
                            />
                        </Form>
                    </CardContent>
                </div>

                {/* Columna derecha: upload de imagen (ALTURAS AJUSTADAS) */}
                <div className="flex flex-col gap-4 w-full max-w-lg mx-auto md:max-w-none">
                    <CardHeader className="p-0 mb-4">
                        <h2 className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 border-b pb-2">Imagen del Curso</h2>
                    </CardHeader>

                    {/* Dropzone (Altura h-40) */}
                    <AnimatePresence>
                        {!file && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden"
                            >
                                <Dropzone
                                    accept={{ "image/*": [] }}
                                    maxFiles={1}
                                    maxSize={5 * 1024 * 1024}
                                    onDrop={handleDrop}
                                    onError={console.error}
                                    src={file ? [file] : []}
                                    className="rounded border-2 border-dashed border-blue-400 p-6 h-60 flex items-center justify-center text-center transition-all hover:border-blue-600"
                                >
                                    <DropzoneEmptyState />
                                    <DropzoneContent />
                                </Dropzone>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Previsualización de la imagen (Altura h-24 con estilo forzado) */}
                    <AnimatePresence>
                        {file && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.2 }}
                                className="relative h-60 mt-2 border border-gray-300 dark:border-gray-700 rounded shadow-md overflow-hidden" // CLASE h-24
                                style={{ maxHeight: '240px' }} // ESTILO EN LÍNEA
                            >
                                <img
                                    src={URL.createObjectURL(file)}
                                    alt="Preview"
                                    className="w-full h-full object-cover"
                                />
                                <button
                                    type="button"
                                    onClick={handleRemove}
                                    className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-1 shadow hover:bg-red-700 transition"
                                    title="Eliminar imagen"
                                >
                                    <X size={16} />
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Botones centrados respecto a las 2 columnas */}
            <div className="flex justify-center mt-10 gap-6">
                <Button
                    type="submit"
                    form="create-course-form"
                    className="px-8 py-3 text-lg flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded shadow-md transition"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <>
                            <Spinner size={20} variant="circle-filled" className="text-white" />
                            Creando Curso...
                        </>
                    ) : (
                        "Crear Curso"
                    )}
                </Button>
                <Link to=".." className="flex items-center justify-center">
                    <Button variant="outline" className="px-8 py-3 text-lg rounded">
                        Cancelar
                    </Button>
                </Link>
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
                                    ? "Creando curso..."
                                    : "Cargando..."}
                            </p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Overlay animado (sin cambios funcionales) */}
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
                                <div className={"flex justify-center align-middle w-full mb-4"}>
                                    {dialogInfo?.variant === "success" ? (
                                    <BadgeCheck color="#16a34a" size={80}/>) : (<BadgeX color="#dc2626" size={80}/>)}
                                </div>
                                <h2
                                    className={`text-xl font-semibold mb-2 ${dialogInfo?.variant === "success" ? "text-green-600" : "text-red-600"
                                    }`}
                                >
                                    {dialogInfo?.title}
                                </h2>
                                <p className="text-base">Curso creado con éxito</p>
                            </motion.div>
                        </motion.div>
                    </Portal>
                )}
            </AnimatePresence>
        </div>
    );
}
