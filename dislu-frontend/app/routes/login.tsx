// Login.tsx (VERSIÓN FINAL DEFINITIVA: Copy Minimalista)

import { Form, useActionData, useNavigation, redirect } from "@remix-run/react";
import { ActionFunctionArgs, LoaderFunctionArgs, json } from "@remix-run/node";

// --- IMPORTACIONES ESPECÍFICAS DE TU PROYECTO ---
import { dummy_authenticate, google_authentication } from "~/utils/auth.server";
import { ifLoggedIn } from "~/utils/commons.server";
import { CardDescription, CardTitle } from "~/components/ui/card";
import { Label } from "~/components/ui/label";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { useEffect, useState } from "react";
// -------------------------------------------------

const LOGO_SRC = "/logo-light.png";

// Bloque de estilos para forzar el ancho del iframe de Google
const customStyles = `
    /* Selecciona el iframe dentro del contenedor de Google y fuerza el ancho al 100% */
    #googleSignInDiv > div, 
    #googleSignInDiv iframe {
        width: 100% !important;
        max-width: 100% !important;
    }
`;

export default function Login() {
    const data = useActionData<any>();
    const navigation = useNavigation();
    const isSubmitting = navigation.state === "submitting";

    // Manejo de redirección
    useEffect(() => {
        if (data && 'redirectTo' in data && data.redirectTo) {
            window.location.href = data.redirectTo;
        }
    }, [data]);

    // --- Lógica de Google Sign-In ---
    useEffect(() => {
        const googleWindow = window as any;

        // If script already loaded, just render the button again
        if (googleWindow.google) {
            renderGoogleButton();
            return;
        }

        // If script NOT loaded, load it
        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;

        script.onload = () => {
            renderGoogleButton();
        };

        document.body.appendChild(script);

        function renderGoogleButton() {
            const div = document.getElementById("googleSignInDiv");
            if (!div) return;

            // Reset the container (Google fails if there's previous content)
            div.innerHTML = "";

            googleWindow.google.accounts.id.initialize({
                client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID!,
                callback: handleGoogleCredential,
            });

            googleWindow.google.accounts.id.renderButton(div, {
                theme: "outline",
                size: "large",
                width: "100%",
            });
        }
    }, []);


    const [googleError, setGoogleError] = useState<string | null>(null);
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
            const errorText = await res.json();
            setGoogleError(errorText.error);
        }
    }
    // --- Fin Lógica de Google Sign-In ---

    return (
        <div className="flex min-h-svh w-full items-center justify-center p-4 sm:p-8 bg-gray-50 dark:bg-gray-950">
            {/* INYECTAMOS EL ESTILO FORZADO */}
            <style dangerouslySetInnerHTML={{ __html: customStyles }} />

            <div className="flex w-full max-w-4xl h-full md:h-[550px] shadow-2xl rounded-none md:rounded-xl overflow-hidden">

                {/* Panel Izquierdo: Branding/Brillo - TEXTOS SIMPLIFICADOS */}
                <div className="hidden md:flex flex-col justify-between p-8 w-1/2 bg-blue-600 dark:bg-blue-950 text-white">
                    <div className="mt-8 flex items-center space-x-4">
                        <img src={LOGO_SRC} alt="Dislu Logo" className="h-20 w-auto filter brightness-0 invert" />
                        <span className="text-6xl font-bold tracking-widest">DISLU</span>
                    </div>

                    {/* Contenido principal - Textos nuevos y concisos */}
                    <div className="mt-auto mb-auto max-w-xs">
                        <h2 className="text-4xl font-extrabold leading-tight">
                            Accedé a tu plataforma de <span className="text-yellow-300">tutoría IA</span>.
                        </h2>
                        <p className="mt-3 text-blue-200 dark:text-gray-300 text-base">
                            Toda la potencia de la Inteligencia Artificial para la evaluación, el refuerzo académico y la toma de decisiones.
                        </p>
                    </div>

                    {/* Footer */}
                    <footer className="text-xs text-blue-200 dark:text-gray-400">
                        &copy; 2025 Dislu. Todos los derechos reservados.
                    </footer>
                </div>

                {/* Panel Derecho: Formulario de Login */}
                <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-white dark:bg-gray-850">
                    <div className="w-full max-w-sm">
                        {/* Header para móviles */}
                        <header className="md:hidden flex flex-col items-center mb-8">
                            <img src={LOGO_SRC} alt="Dislu Logo" className="h-10 w-auto mb-2" />
                            <CardTitle className="text-2xl font-bold text-gray-800 dark:text-gray-100">Bienvenido</CardTitle>
                        </header>

                        <CardDescription className="text-center md:text-left text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">
                            Inicia Sesión en Dislu
                        </CardDescription>

                        <Form method="post">
                            <div className="flex flex-col gap-5">
                                {/* Campos de Formulario */}
                                <div className="grid gap-1">
                                    <Label htmlFor="email" className="font-medium text-sm">Email</Label>
                                    <Input name="email" placeholder="ejemplo@correo.com" type="email" id="email" required
                                        className="h-10 rounded-lg dark:bg-gray-700 dark:border-gray-600" />
                                </div>
                                <div className="grid gap-1">
                                    <div className="flex items-center">
                                        <Label htmlFor="password" className="font-medium text-sm">Contraseña</Label>
                                        <a href="/forgot-password" className="ml-auto text-xs font-medium text-blue-600 hover:underline dark:text-blue-400">
                                            ¿Olvidaste tu contraseña?
                                        </a>
                                    </div>
                                    <Input name="password" placeholder="**********" id="password" type="password" required
                                        className="h-10 rounded-lg dark:bg-gray-700 dark:border-gray-600" />
                                </div>

                                {/* Botón de Login */}
                                <Button type="submit" disabled={isSubmitting}
                                    className="rounded w-full h-10 text-white font-semibold bg-blue-600 hover:bg-blue-700 transition-colors shadow-md mt-1">
                                    {isSubmitting ? "Accediendo..." : "Iniciar Sesion"}
                                </Button>

                                {data?.error && (
                                    <div className="text-red-600 text-sm text-center bg-red-100 dark:bg-red-900/20 p-2 rounded-lg">
                                        ⚠️ {data.error}
                                    </div>
                                )}

                                {googleError && (
                                    <div className="text-red-600 text-sm text-center bg-red-100 dark:bg-red-900/20 p-2 rounded-lg">
                                        ⚠️ {googleError}
                                    </div>
                                )}

                                {/* Separador */}
                                <div className="relative my-2">
                                    <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-gray-200 dark:border-gray-700" /></div>
                                    <div className="relative flex justify-center text-xs uppercase">
                                        <span className="bg-white dark:bg-gray-850 px-2 text-gray-400">
                                            O
                                        </span>
                                    </div>
                                </div>

                                {/* Contenedor de Google */}
                                <div id="googleSignInDiv" className="w-full flex justify-center" />
                            </div>

                            {/* Enlace de Registro */}
                            <div className="mt-6 text-center text-sm">
                                ¿Nuevo usuario?{" "}
                                <a href="/signup" className="font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400">
                                    Crear una cuenta aquí
                                </a>
                            </div>
                        </Form>
                    </div>
                </div>

            </div>
        </div>
    )
}

// ----------------------------------------------------------------------
// SERVER FUNCTIONS (LOADER Y ACTION)
// ----------------------------------------------------------------------

export async function loader({ request }: LoaderFunctionArgs) {
    const result = await ifLoggedIn(request, async () => redirect("/home"));
    return result?.response ?? null;
}

export async function action({ request }: ActionFunctionArgs) {
    const formData = await request.formData();
    const email = formData.get("email");
    const password = formData.get("password");

    if (typeof email !== "string" || typeof password !== "string") {
        return json({ error: "Datos de formulario inválidos." }, { status: 400 });
    }

    const response = await dummy_authenticate(email, password);

    if (!response.ok) {
        const errorText = await response.text();
        const status = response.status;

        let userMessage = "Ha ocurrido un error. Inténtalo nuevamente.";

        // --- Mapeo inteligente ---
        if (status === 401 || status === 403) {
            userMessage = "Credenciales incorrectas.";
        }
        // fallback por si el backend envía el texto antiguo
        else if (errorText?.toLowerCase().includes("no matching credentials")) {
            userMessage = "Credenciales incorrectas.";
        }

        return json({ error: userMessage }, { status });
    }

    const setCookie = response.headers.get("set-cookie");

    if (setCookie) {
        return redirect("/home", {
            headers: {
                "Set-Cookie": setCookie,
            },
        });
    }

    return redirect("/home");
}
