import {LoaderFunctionArgs} from "@remix-run/node";
import {fetchUserData} from "app/utils/user.server";
import {UserData} from "app/utils/types.server";
import {useLoaderData} from "@remix-run/react";
import {Button} from "app/components/ui/button";
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "app/components/ui/card";
import {Badge} from "app/components/ui/badge";
import {Avatar, AvatarFallback, AvatarImage} from "app/components/ui/avatar";
import {Camera, Calendar, Mail, MapPin, Trash2, Key, Shield} from "lucide-react";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "app/components/ui/tabs";
import {Label} from "app/components/ui/label";
import {Input} from "app/components/ui/input";
import {Textarea} from "app/components/ui/textarea";
import {Separator} from "app/components/ui/separator";
import {Switch} from "app/components/ui/switch";
import {SectionCards} from "~/components/section-cards";

//TODO: Aca hay que cargar la info del perfil
export default function Profile() {

    const {userData} = useLoaderData<{ userData: UserData }>();
    //NOTE:En el avatar hay que hacer un retrieve de la imagen
    return (
        <div className="@xl/main:grid-cols-2 @5xl/main:grid-cols-4 grid grid-cols-1 gap-4 px-4 lg:px-6">
            <CardTitle>
            </CardTitle>
            <Card>
                <CardContent className="p-6">
                    <div className="flex flex-col items-start gap-6 md:flex-row md:items-center">
                        <div className="relative">
                            <Avatar className="h-24 w-24">
                                <AvatarImage src="https://bundui-images.netlify.app/avatars/08.png" alt="Profile"/>
                                <AvatarFallback className="text-2xl">GS</AvatarFallback>
                            </Avatar>
                            <Button
                                size="icon"
                                variant="outline"
                                className="absolute -right-2 -bottom-2 h-8 w-8 rounded-full">
                                <Camera/>
                            </Button>
                        </div>
                        <div className="flex-1 space-y-2">
                            <div className="flex flex-col gap-2 md:flex-row md:items-center">
                                <h1 className="text-2xl font-bold">{userData.name} {userData.surname}</h1>
                                <Badge variant="secondary">Pro Member</Badge>
                            </div>
                            <p className="text-muted-foreground">{userData.id}</p>
                            <p className="text-muted-foreground">Senior Product Designer</p>
                            <div className="text-muted-foreground flex flex-wrap gap-4 text-sm">
                                <div className="flex items-center gap-1">
                                    <Mail className="size-4"/>
                                    {userData.email}
                                </div>
                                <div className="flex items-center gap-1">
                                    <MapPin className="size-4"/>
                                    Buenos Aires, AR
                                </div>
                                <div className="flex items-center gap-1">
                                    <Calendar className="size-4"/>
                                    Joined March 2025
                                </div>
                            </div>
                        </div>
                        <Button variant="default">Edit Profile</Button>
                    </div>
                </CardContent>
            </Card>


            <Tabs defaultValue="personal" className="space-y-6">
                <div>
                    <TabsList className="grid w-full grid-cols-4 rounded-b">
                        <TabsTrigger value="personal">Personal</TabsTrigger>
                        <TabsTrigger value="account">Cuenta</TabsTrigger>
                        <TabsTrigger value="security">Seguridad</TabsTrigger>
                        <TabsTrigger value="notifications">Notificaciones</TabsTrigger>
                    </TabsList>
                </div>
                {/* Personal Information */}
                <TabsContent value="personal" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Informacion personal</CardTitle>
                            <CardDescription>Actualizá tu información de perfil.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="firstName">Nombre</Label>
                                    <Input id="firstName" defaultValue={userData.name}/>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="lastName">Apellido</Label>
                                    <Input id="lastName" defaultValue={userData.surname}/>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input id="email" type="email" defaultValue={userData.email}/>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Teléfono</Label>
                                    <Input id="phone" defaultValue="+1 (555) 123-4567"/>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="jobTitle">Puesto</Label>
                                    <Input id="jobTitle" defaultValue="Senior Product Designer"/>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="company">Instituto</Label>
                                    <Input id="company" defaultValue="UTN BA"/>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="bio">Bio</Label>
                                <Input
                                    id="bio"
                                    placeholder="Tell us about yourself..."
                                    defaultValue=""
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="location">Ubicación</Label>
                                <Input id="location" defaultValue="Buenos Aires, AR"/>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

            </Tabs>
        </div>
    )
}

export async function loader({request}: LoaderFunctionArgs) {
    let userData = await fetchUserData(request);
    userData = await userData.json();
    return {userData};
}
