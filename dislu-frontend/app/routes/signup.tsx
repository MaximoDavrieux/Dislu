import { ActionFunctionArgs, json } from "@remix-run/node";
import { Link, Form, useActionData, useLoaderData, useNavigate } from "@remix-run/react";
import { LoaderFunctionArgs, redirect } from "@remix-run/node";
import { useEffect, useState } from "react";
import { dummy_register } from "~/utils/auth.server";
import { ifLoggedIn } from "~/utils/commons.server";
import { InstitutionData } from "~/utils/types.server";
import { fetchInstitutions } from "~/utils/institution.server";

// Importación de componentes de UI
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { CardDescription } from "~/components/ui/card";
import { Label } from "~/components/ui/label";

const LOGO_SRC = "/logo-light.png";

export default function Signup() {
    const data = useActionData<typeof action>();
    const { institutionsData } = useLoaderData<{ institutionsData: InstitutionData[] }>();
    const navigate = useNavigate();

    // Manejo de redirección después del registro exitoso
    useEffect(() => {
        if (data?.navigateTo) {
            const timer = setTimeout(() => {
                navigate(data.navigateTo); // Redirige después de 2 segundos
            }, 2000);
            return () => clearTimeout(timer);
        }
    }, [data, navigate]);


    // --- Lógica de Google Sign-In ---
    useEffect(() => {
        const googleWindow = window as any;
        if (googleWindow.googleRendered) return;

        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;

        script.onload = () => {
            if (!googleWindow.google) {
                console.error("Google script did not load correctly");
                return;
            }

            googleWindow.google.accounts.id.initialize({
                client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID!,
                callback: handleGoogleCredential,
            });

            googleWindow.google.accounts.id.renderButton(
                document.getElementById("googleSignInDiv"),
                { theme: "outline", size: "large", width: "100%" }
            );
        };

        googleWindow.googleRendered = true;
        document.body.appendChild(script);
    }, []);

    async function handleGoogleCredential(response: any) {
        const idToken = response.credential;
        const res: Response = await fetch("/auth/google", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token: idToken }),
        });

        if (res.ok || res.status === 302) {
            window.location.href = "/home";
        } else {
            const errorText = await res.text();
            alert("Google login failed: " + errorText);
        }
    }
    // --- Fin Lógica de Google Sign-In ---


    return (
        // El contenedor externo mantiene el min-h-svh y el centrado
        <div className="flex min-h-svh w-full items-center justify-center p-4 sm:p-8 md:py-10 bg-gray-50 dark:bg-gray-950">
            {/* Altura fijada a md:h-[550px] para que coincida con el login */}
            <div className="flex w-full max-w-4xl h-full md:h-[550px] shadow-2xl rounded-none md:rounded-xl overflow-hidden">

                {/* Panel Izquierdo: Branding/Brillo */}
                <div className="hidden md:flex flex-col justify-between p-8 w-1/2 bg-blue-600 dark:bg-blue-950 text-white">
                    <div className="mt-8 flex items-center space-x-4">
                        <img src={LOGO_SRC} alt="Dislu Logo" className="h-20 w-auto filter brightness-0 invert" />
                        <span className="text-6xl font-bold tracking-widest">DISLU</span>
                    </div>

                    <div className="mt-auto mb-auto max-w-xs">
                        <h2 className="text-4xl font-extrabold leading-tight">
                            Comienza a <span className="text-yellow-300">transformar</span> tu experiencia educativa.
                        </h2>
                        <p className="mt-3 text-blue-200 dark:text-gray-300 text-base">
                            Regístrate para acceder a tutorías asistidas por IA y herramientas de evaluación que elevan el nivel del aprendizaje.
                        </p>
                    </div>

                    <footer className="text-xs text-blue-200 dark:text-gray-400">
                        &copy; 2025 Dislu. Plataforma educativa y de tutoría.
                    </footer>
                </div>

                {/* Panel Derecho: Formulario de Registro */}
                {/* [AJUSTE CLAVE]: Se reduce el padding vertical a py-6 para dar más espacio interno. */}
                <div className="w-full md:w-1/2 flex items-center justify-center py-6 px-8 bg-white dark:bg-gray-850 overflow-y-auto">
                    <div className="w-full max-w-sm">

                        {/* Header para móviles */}
                        <header className="md:hidden flex flex-col items-center mb-8">
                            <img src={LOGO_SRC} alt="Dislu Logo" className="h-10 w-auto mb-2" />
                            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Registrate</h1>
                        </header>

                        <CardDescription className="text-center md:text-left text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">
                            Crear una cuenta Dislu
                        </CardDescription>

                        {/* [AJUSTE CLAVE]: Se aumentó el espacio entre elementos del formulario a gap-4 */}
                        <Form method="post" className="flex flex-col gap-4">

                            <div className="grid grid-cols-2 gap-4">
                                {/* 1. Nombre */}
                                <div className="grid gap-2">
                                    <Label htmlFor="name">Nombre</Label>
                                    <Input
                                        name="name"
                                        type="text"
                                        placeholder="Tu nombre"
                                        className="h-10 rounded-lg dark:bg-gray-700 dark:border-gray-600"
                                        required
                                    />
                                </div>

                                {/* 2. Apellido */}
                                <div className="grid gap-2">
                                    <Label htmlFor="surname">Apellido</Label>
                                    <Input
                                        name="surname"
                                        type="text"
                                        placeholder="Tu apellido"
                                        className="h-10 rounded-lg dark:bg-gray-700 dark:border-gray-600"
                                        required
                                    />
                                </div>
                            </div>

                            {/* 3. Email */}
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    name="email"
                                    type="email"
                                    placeholder="ejemplo@correo.com"
                                    className="h-10 rounded-lg dark:bg-gray-700 dark:border-gray-600"
                                    required
                                />
                            </div>

                            {/* 4. Contraseña */}
                            <div className="grid gap-2">
                                <Label htmlFor="password">Contraseña</Label>
                                <Input
                                    name="password"
                                    type="password"
                                    placeholder="Mínimo 8 caracteres"
                                    className="h-10 rounded-lg dark:bg-gray-700 dark:border-gray-600"
                                    required
                                />
                            </div>

                            {/* 5. Confirmar Contraseña */}
                            <div className="grid gap-2">
                                <Label htmlFor="password_confirmation">Confirmar Contraseña</Label>
                                <Input
                                    name="password_confirmation"
                                    type="password"
                                    placeholder="Repetir Contraseña"
                                    className="h-10 rounded-lg dark:bg-gray-700 dark:border-gray-600"
                                    required
                                />
                            </div>

                            <Button type="submit" className="rounded w-full h-10 text-white font-semibold bg-blue-600 hover:bg-blue-700 transition-colors shadow-md mt-2">
                                Crear cuenta
                            </Button>
                        </Form>

                        {/* Mensajes de error/éxito con estilos de alerta */}
                        {data?.error ? (
                            <div className="text-red-600 text-sm text-center bg-red-100 dark:bg-red-900/20 p-2 rounded-lg mt-4">
                                ⚠️ {data.error}
                            </div>
                        ) : data?.message ? (
                            <div className="text-green-600 text-sm text-center bg-green-100 dark:bg-green-900/20 p-2 rounded-lg mt-4">
                                ✅ {data.message}
                            </div>
                        ) : null}
                        {/* Separador */}
                        {/*
                        <div className="relative my-1">
                            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-gray-200 dark:border-gray-700" /></div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-white dark:bg-gray-850 px-2 text-gray-400">
                                    O
                                </span>
                            </div>
                        </div>

                         Contenedor de Google 
                        <div id="googleSignInDiv" className="w-full flex justify-center" />
*/}

                        {/* Link de Login */}
                        <div className="mt-4 text-center text-sm">
                            ¿Ya estás registrado?{" "}
                            <Link
                                to="/login"
                                className="font-bold rounded text-blue-600 hover:text-blue-700 dark:text-blue-400">
                                Iniciar sesión
                            </Link>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    )
}

// ----------------------------------------------------------------------
// SERVER FUNCTIONS (ACTION Y LOADER)
// ----------------------------------------------------------------------

export async function action({ request }: ActionFunctionArgs) {
    const formData = await request.formData();
    const userData = Object.fromEntries(formData);

    if (formData.get("password") !== formData.get("password_confirmation")) {
        return json({ error: "Las contraseñas no coinciden" }, { status: 400 });
    }

    const response = await dummy_register(request, JSON.stringify(userData));

    if (!response.ok) {
        return response.json();
    }

    const user_id = (await response.json());
    console.log("Se creo un nuevo usuario con id " + user_id.id);

    return json(
        { message: "¡Te has registrado exitosamente!", navigateTo: "/login" },
        { status: 201 }
    );
}

export async function loader({ request }: LoaderFunctionArgs) {

    const result = await ifLoggedIn(request, async () => redirect("/home"));
    if (result?.response) { return result.response }

    const institutionsData: InstitutionData[] = await (await fetchInstitutions(request)).json();
    console.log(institutionsData);
    return { institutionsData }
}
