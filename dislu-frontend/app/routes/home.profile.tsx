import { LoaderFunctionArgs } from "@remix-run/node";
import { fetchUserData } from "app/utils/user.server";
import { UserData } from "app/utils/types.server";
import { useLoaderData } from "@remix-run/react";
import { Button } from "app/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "app/components/ui/card";
import { Badge } from "app/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "app/components/ui/avatar";
import { Camera, Calendar, Mail, MapPin } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "app/components/ui/tabs";
import { Label } from "app/components/ui/label";
import { Input } from "app/components/ui/input";

export default function Profile() {
    const { userData } = useLoaderData<{ userData: UserData }>();

    return (
        <div className="@xl/main:grid-cols-2 @5xl/main:grid-cols-4 grid grid-cols-1 gap-4 px-4 lg:px-6">
            <CardTitle></CardTitle>
            <Card>
                <CardContent className="p-6">
                    <div className="flex flex-col items-start gap-6 md:flex-row md:items-center">
                        <div className="relative">
                            <Avatar className="h-24 w-24">
                                <AvatarImage
                                    src="https://bundui-images.netlify.app/avatars/08.png"
                                    alt="Profile"
                                />
                                <AvatarFallback className="text-2xl">GS</AvatarFallback>
                            </Avatar>
                            <Button
                                size="icon"
                                variant="outline"
                                className="absolute -right-2 -bottom-2 h-8 w-8 rounded-full"
                            >
                                <Camera />
                            </Button>
                        </div>
                        <div className="flex-1 space-y-2">
                            <div className="flex flex-col gap-2 md:flex-row md:items-center">
                                <h1 className="text-2xl font-bold">
                                    {userData.name} {userData.surname}
                                </h1>
                                <Badge variant="secondary">Pro Member</Badge>
                            </div>
                            <p className="text-muted-foreground">{userData.id}</p>
                            <p className="text-muted-foreground">Senior Product Designer</p>
                            <div className="text-muted-foreground flex flex-wrap gap-4 text-sm">
                                <div className="flex items-center gap-1">
                                    <Mail className="size-4" />
                                    {userData.email}
                                </div>
                                <div className="flex items-center gap-1">
                                    <MapPin className="size-4" />
                                    Buenos Aires, AR
                                </div>
                                <div className="flex items-center gap-1">
                                    <Calendar className="size-4" />
                                    Joined March 2025
                                </div>
                            </div>
                        </div>
                        <Button variant="default" className="rounded">Edit Profile</Button>
                    </div>
                </CardContent>
            </Card>

            {/* 🔹 Tabs estilo píldora */}
            <Tabs defaultValue="personal" className="space-y-6">
                <div>
                    <TabsList className="flex w-full rounded-full bg-muted/30 p-1">
                        <TabsTrigger
                            value="personal"
                            className="flex-1 rounded-full px-4 py-2 transition-colors hover:bg-muted/50 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                        >
                            Personal
                        </TabsTrigger>
                        <TabsTrigger
                            value="account"
                            className="flex-1 rounded-full px-4 py-2 transition-colors hover:bg-muted/50 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                        >
                            Cuenta
                        </TabsTrigger>
                        <TabsTrigger
                            value="security"
                            className="flex-1 rounded-full px-4 py-2 transition-colors hover:bg-muted/50 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                        >
                            Seguridad
                        </TabsTrigger>
                        <TabsTrigger
                            value="notifications"
                            className="flex-1 rounded-full px-4 py-2 transition-colors hover:bg-muted/50 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                        >
                            Notificaciones
                        </TabsTrigger>
                    </TabsList>
                </div>

                {/* Personal */}
                <TabsContent value="personal" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Información personal</CardTitle>
                            <CardDescription>Actualizá tu información de perfil.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="firstName">Nombre</Label>
                                    <Input id="firstName" defaultValue={userData.name} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="lastName">Apellido</Label>
                                    <Input id="lastName" defaultValue={userData.surname} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input id="email" type="email" defaultValue={userData.email} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Teléfono</Label>
                                    <Input id="phone" defaultValue="+1 (555) 123-4567" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="jobTitle">Puesto</Label>
                                    <Input id="jobTitle" defaultValue="Senior Product Designer" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="company">Instituto</Label>
                                    <Input id="company" defaultValue="UTN BA" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="bio">Bio</Label>
                                <Input id="bio" placeholder="Contanos sobre vos..." defaultValue="" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="location">Ubicación</Label>
                                <Input id="location" defaultValue="Buenos Aires, AR" />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Cuenta */}
                <TabsContent value="account" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Configuración de cuenta</CardTitle>
                            <CardDescription>Aquí podés cambiar tu email o preferencias de cuenta.</CardDescription>
                        </CardHeader>
                        <CardContent>{/* TODO: contenido cuenta */}</CardContent>
                    </Card>
                </TabsContent>

                {/* Seguridad */}
                <TabsContent value="security" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Seguridad</CardTitle>
                            <CardDescription>Opciones de contraseña y autenticación.</CardDescription>
                        </CardHeader>
                        <CardContent>{/* TODO: contenido seguridad */}</CardContent>
                    </Card>
                </TabsContent>

                {/* Notificaciones */}
                <TabsContent value="notifications" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Notificaciones</CardTitle>
                            <CardDescription>Controlá cómo y cuándo recibir alertas.</CardDescription>
                        </CardHeader>
                        <CardContent>{/* TODO: contenido notificaciones */}</CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}

export async function loader({ request }: LoaderFunctionArgs) {
    let userData = await fetchUserData(request);
    userData = await userData.json();
    return { userData };
}
