import { LoaderFunctionArgs } from "@remix-run/node";
import { fetchUserData } from "app/utils/user.server";
import { UserData } from "app/utils/types.server";
import { useLoaderData } from "@remix-run/react";
import { Button } from "app/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "app/components/ui/card";
import { Badge } from "app/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "app/components/ui/avatar";
import { Camera, Calendar, Mail, MapPin, Upload } from "lucide-react";
import { Label } from "app/components/ui/label";
import { Input } from "app/components/ui/input";
import {
    Dialog,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "~/components/ui/dialog";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function Profile() {
    const { userData } = useLoaderData<{ userData: UserData }>();

    // Estado del dialog y de la imagen seleccionada
    const [open, setOpen] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);

    // Estado de edición del perfil
    const [isEditing, setIsEditing] = useState(false);

    // Estado local de los campos del formulario
    const [formData, setFormData] = useState({
        name: userData.name,
        surname: userData.surname,
        email: userData.email,
        phone: "+1 (555) 123-4567",
        jobTitle: "Senior Product Designer",
        company: "UTN BA",
        bio: "",
        location: "Buenos Aires, AR",
    });

    // Manejo de cambio de archivos
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const imageUrl = URL.createObjectURL(file);
            setPreview(imageUrl);
        }
    };

    const handleSavePhoto = () => {
        // TODO: enviar la imagen al backend
        setOpen(false);
    };

    // Manejo de cambios en los inputs
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setFormData((prev) => ({ ...prev, [id]: value }));
    };

    // Alternar entre edición y guardado
    const handleToggleEdit = () => {
        if (isEditing) {
            // TODO: guardar en backend
            console.log("Datos guardados:", formData);
        }
        setIsEditing(!isEditing);
    };

    return (
        <div className="@xl/main:grid-cols-2 @5xl/main:grid-cols-4 grid grid-cols-1 gap-4 px-4 lg:px-6">
            <Card>
                <CardContent className="p-6">
                    <div className="flex flex-col items-start gap-6 md:flex-row md:items-center">
                        <div className="relative">
                            <Avatar className="h-24 w-24">
                                <AvatarImage
                                    src={preview || "https://bundui-images.netlify.app/avatars/08.png"}
                                    alt="Profile"
                                />
                                <AvatarFallback className="text-2xl">GS</AvatarFallback>
                            </Avatar>
                            <Button
                                size="icon"
                                variant="outline"
                                className="absolute -right-2 -bottom-2 h-8 w-8 rounded-full"
                                onClick={() => setOpen(true)}
                            >
                                <Camera />
                            </Button>
                        </div>

                        <div className="flex-1 space-y-2">
                            <div className="flex flex-col gap-2 md:flex-row md:items-center">
                                <h1 className="text-2xl font-bold">
                                    {formData.name} {formData.surname}
                                </h1>
                                <Badge variant="secondary">Pro Member</Badge>
                            </div>
                            <p className="text-muted-foreground">{userData.id}</p>
                            <p className="text-muted-foreground">{formData.jobTitle}</p>
                            <div className="text-muted-foreground flex flex-wrap gap-4 text-sm">
                                <div className="flex items-center gap-1">
                                    <Mail className="size-4" />
                                    {formData.email}
                                </div>
                                <div className="flex items-center gap-1">
                                    <MapPin className="size-4" />
                                    {formData.location}
                                </div>
                                <div className="flex items-center gap-1">
                                    <Calendar className="size-4" />
                                    Joined March 2025
                                </div>
                            </div>
                        </div>

                        <Button
                            variant={isEditing ? "default" : "default"}
                            className="rounded"
                            onClick={handleToggleEdit}
                        >
                            {isEditing ? "Guardar" : "Edit Profile"}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Información personal */}
            <Card>
                <CardHeader>
                    <CardTitle>Información personal</CardTitle>
                    <CardDescription>
                        {isEditing
                            ? "Editá tu información y luego guardá los cambios."
                            : "Actualizá tu información de perfil."}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="name">Nombre</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                disabled={!isEditing}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="surname">Apellido</Label>
                            <Input
                                id="surname"
                                value={formData.surname}
                                onChange={handleInputChange}
                                disabled={!isEditing}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                disabled={!isEditing}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="phone">Teléfono</Label>
                            <Input
                                id="phone"
                                value={formData.phone}
                                onChange={handleInputChange}
                                disabled={!isEditing}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="jobTitle">Puesto</Label>
                            <Input
                                id="jobTitle"
                                value={formData.jobTitle}
                                onChange={handleInputChange}
                                disabled={!isEditing}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="company">Instituto</Label>
                            <Input
                                id="company"
                                value={formData.company}
                                onChange={handleInputChange}
                                disabled={!isEditing}
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="bio">Bio</Label>
                        <Input
                            id="bio"
                            placeholder="Contanos sobre vos..."
                            value={formData.bio}
                            onChange={handleInputChange}
                            disabled={!isEditing}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="location">Ubicación</Label>
                        <Input
                            id="location"
                            value={formData.location}
                            onChange={handleInputChange}
                            disabled={!isEditing}
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Modal para subir foto */}
            <Dialog open={open} onOpenChange={setOpen}>
                <AnimatePresence>
                    {open && (
                        <motion.div
                            className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/50"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => setOpen(false)}
                        >
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.25, ease: "easeOut" }}
                                className="
                                    relative w-full max-w-[480px] sm:max-w-[600px]
                                    rounded-2xl p-6 shadow-xl
                                    bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))]
                                    border border-[hsl(var(--border))]
                                    transition-colors duration-300
                                "
                                onClick={(e) => e.stopPropagation()}
                            >
                                <button
                                    onClick={() => setOpen(false)}
                                    className="absolute right-4 top-4 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
                                >
                                    ✕
                                </button>

                                <DialogHeader>
                                    <DialogTitle className="text-xl font-semibold text-[hsl(var(--foreground))]">
                                        Cambiar foto de perfil
                                    </DialogTitle>
                                    <DialogDescription className="text-[hsl(var(--muted-foreground))] mb-4">
                                        Seleccioná una imagen desde tu computadora.
                                    </DialogDescription>
                                </DialogHeader>

                                <div className="flex flex-col items-center gap-4">
                                    {preview ? (
                                        <img
                                            src={preview}
                                            alt="Preview"
                                            className="h-32 w-32 rounded-full object-cover border border-[hsl(var(--border))]"
                                        />
                                    ) : (
                                        <div
                                            className="h-32 w-32 flex items-center justify-center rounded-full border border-dashed border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))]"
                                        >
                                            <Upload className="h-6 w-6" />
                                        </div>
                                    )}

                                    <Input
                                        id="file"
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="cursor-pointer text-sm"
                                    />
                                </div>

                                <DialogFooter className="mt-6 flex justify-end gap-2">
                                    <Button
                                        variant="secondary"
                                        onClick={() => setOpen(false)}
                                        className="rounded px-4"
                                    >
                                        Cancelar
                                    </Button>
                                    <Button
                                        onClick={handleSavePhoto}
                                        className="rounded bg-primary text-primary-foreground hover:bg-primary/90"
                                    >
                                        Guardar
                                    </Button>
                                </DialogFooter>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </Dialog>
        </div>
    );
}

export async function loader({ request }: LoaderFunctionArgs) {
    let userData = await fetchUserData(request);
    userData = await userData.json();
    return { userData };
}
