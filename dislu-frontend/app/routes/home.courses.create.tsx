import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { Form, useActionData, useLoaderData, Link, useNavigation } from "@remix-run/react";
import { useState, useEffect, useRef } from "react";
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
    SelectLabel,
} from "~/components/ui/select";
import { refreshCourses } from "./home.courses.search";
import { motion, AnimatePresence } from "framer-motion";
import { Portal } from "@radix-ui/react-portal";
import { Spinner } from "~/components/ui/spinner";
import {
    Dropzone,
    DropzoneContent,
    DropzoneEmptyState,
} from "~/components/ui/dropzone/file-upload";
import { X, Image as ImageIcon } from "lucide-react";

export async function loader({ request }: LoaderFunctionArgs) {
    const institutionsData: InstitutionData[] = await (await fetchInstitutions(request)).json();
    return { institutionsData };
}

export const action = async ({ request }: ActionFunctionArgs) => {
    const formData = await request.formData();
    const result = await createCourse(request, formData); //agregado de imagen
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
            {/* Controles superiores */}
            <div className="flex justify-end w-full mb-4">
                <div className="flex items-center gap-2 bg-muted/40 dark:bg-muted/20 rounded px-3 py-2 shadow-sm">
                    <Button asChild variant="ghost" className="text-base px-4 py-2 rounded">
                        <Link to="..">Volver</Link>
                    </Button>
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

            {/* Layout en 2 columnas */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 w-full max-w-5xl">
                {/* Columna izquierda: formulario */}
                <div className="w-full max-w-sm">
                    <CardHeader>
                        <CardTitle className="text-2xl">Crear curso</CardTitle>
                        <CardDescription>Completá todos los datos de tu curso</CardDescription>
                    </CardHeader>

                    <CardContent>
                        <Form id="create-course-form" method="post" encType="multipart/form-data">
                            <div className="flex flex-col gap-6">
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

                                <div className="grid gap-2">
                                    <Label htmlFor="institution_id">Institución:</Label>
                                    <Select value={institution} onValueChange={setInstitution} required>
                                        <SelectTrigger name="institution_id">
                                            <SelectValue placeholder="Seleccionar institución" />
                                        </SelectTrigger>
                                        <SelectContent>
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
                                    <Label htmlFor="is_self_enrollment_allowed">Auto-matriculación</Label>
                                </div>

                                {/* Campo oculto de imagen (sincronizado con Dropzone) */}
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    name="image"
                                    accept="image/*"
                                    hidden
                                    required
                                />
                            </div>
                        </Form>
                    </CardContent>
                </div>

                {/* Columna derecha: upload de imagen */}
                <div className="flex flex-col items-center justify-start gap-4 mt-6 md:mt-12">
                    <Label className="text-base font-medium mb-2">Imagen del curso</Label>
                    <Label className="text-sm font-medium mb-2">Los alumnos verán la imagen del curso al visitarlo</Label>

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
