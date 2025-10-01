import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Form } from "@remix-run/react";
import { Label } from "~/components/ui/label";
import { InstitutionData } from "~/utils/types.server";
import { useState } from "react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    SelectGroup,
    SelectLabel
} from "~/components/ui/select";


interface SignupProps {
    heading?: string;
    logo: {
        url: string;
        src: string;
        alt: string;
        title?: string;
    };
    institutionsData: InstitutionData[],
    buttonText?: string;
    googleText?: string;
    signupText?: string;
    signupUrl?: string;
}

const SignupForm = ({
    buttonText = "Crear cuenta",
    institutionsData
}: SignupProps) => {

    const [institution, setInstitution] = useState<string>(() => institutionsData[0]?.id || "");
    return (
        <div className={"flex flex-col gap-6"}>
            <Card>
                <CardHeader>
                    <div><CardTitle className="text-2xl">Registrate

                    </CardTitle>
                        <img
                            src="/logo-dark.png"
                            alt="Dislu Logo Dark"
                            className="h-8 w-8 object-contain hidden dark:block"
                        />
                    </div>
                    <CardDescription>
                        Ingresa tus datos
                    </CardDescription>
                </CardHeader>
                <CardContent>

                    <Form method="post">
                        <div className="flex flex-col gap-6">
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
                                <Input

                                    name="email"
                                    type="email"
                                    placeholder="Email"
                                    className="text-sm"
                                    required
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="password">Password</Label>
                                <Input
                                    name="password"
                                    type="password"
                                    placeholder="Password"
                                    className="text-sm"
                                    required
                                />
                            </div>
                            <Input
                                name="password_confirmation"
                                type="password"
                                placeholder="Confirm Password"
                                className="text-sm"
                                required
                            />
                            <div className="grid gap-2">
                                <Label htmlFor="name">Nombre</Label>
                                <Input
                                    name="name"
                                    type="text"
                                    placeholder="Pepe"
                                    className="text-sm"
                                    required
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="surname">Apellido</Label>
                                <Input
                                    name="surname"
                                    type="text"
                                    placeholder="Gonzales"
                                    className="text-sm"
                                    required
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="institution_id">
                                    Institución:</Label>
                                <Select value={institution} onValueChange={setInstitution} required>
                                    <SelectTrigger id="institution" name="institution_id"
                                        className="border p-1 rounded">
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
                                {/* este input es lo que viaja al backend */}
                                <input type="hidden" name="institution_id" value={institution} required />
                            </div>


                            <Button type="submit" className="w-full">
                                {buttonText}
                            </Button>
                        </div>
                        <div className="mt-4 text-center text-sm">
                            Ya estas registrado?{" "}
                            <a
                                href="/login_dummy"
                                className="text-primary font-medium hover:underline">
                                Login
                            </a>
                        </div>
                    </Form>
                </CardContent>
            </Card>
        </div>
    );
};

export {
    SignupForm
};
