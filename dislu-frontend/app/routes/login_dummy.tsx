import { Form, redirect, useActionData, useNavigation } from "@remix-run/react"
import { dummy_authenticate, google_authentication } from "~/utils/auth.server";

import { ifLoggedIn } from "~/utils/commons.server";
import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Label } from "~/components/ui/label";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { useEffect } from "react";



export default function Login() {
    const data = useActionData<typeof action>();
    const navigation = useNavigation();
    console.log(data);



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

            console.log('VITE_GOOGLE_CLIENT_ID from process.env:', process.env.VITE_GOOGLE_CLIENT_ID);
            console.log('VITE_GOOGLE_CLIENT_ID from process.env:', import.meta.env.VITE_GOOGLE_CLIENT_ID!);
            googleWindow.google.accounts.id.initialize({
                client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID!,
                callback: handleGoogleCredential,
            });

            // Render the Google button into the div below
            googleWindow.google.accounts.id.renderButton(
                document.getElementById("googleSignInDiv"),
                { theme: "outline", size: "large", width: 300 }

            );
        };

        googleWindow.googleRendered = true;
        document.body.appendChild(script);

        return () => {
            //document.body.removeChild(script);
        };
    }, []);

    async function handleGoogleCredential(response: any) {
        const idToken = response.credential;


        console.log("Token google:" + idToken);
        const res: Response = await fetch("/auth/google", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token: idToken }),
        });
        if (!res.ok) {
            const errorText = await res.text();
            alert("Google login failed: " + errorText);
            return;
        }
        window.location.href = "/home";

        // Send token to your backend route (Remix action)
        /*  const res = await fetch("/api/auth/google", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token: idToken }),
          });
      
          if (res.ok) {
            window.location.href = "/home";
          } else {
            alert("Google login failed");
          }
      
              */
    }

    return (
        <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
            <div className="w-full max-w-sm">
                <Card>
                    <CardHeader>
                        <div><CardTitle className="text-2xl">Dislu Login
                        </CardTitle>
                        </div>
                        <CardDescription>
                            Ingresa tu mail para ingresar a tu cuenta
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
                                        id="email"
                                        placeholder="m@example.com"
                                        required
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <div className="flex items-center">
                                        <Label htmlFor="password">Contraseña</Label>
                                        <a
                                            href="/forgot-password"
                                            className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                                        >
                                            Olvidaste tu contraseña?
                                        </a>
                                    </div>
                                    <Input
                                        name="password"
                                        id="password"
                                        type="password"
                                        required />
                                </div>
                                <Button type="submit" disabled={navigation.state === "submitting"} variant="outline"
                                    className="w-full">
                                    Login
                                </Button>
                                {data?.error && (
                                    <div style={{ color: "red", marginBottom: "1rem" }}>
                                        {data.error}
                                    </div>
                                )}



                                <div id="googleSignInDiv" className="flex justify-center mt-2" >
                                </div>
                            </div>
                            <div className="mt-4 text-center text-sm">
                                No tenes una cuenta?{" "}
                                <a
                                    href="/signup"
                                    className="underline underline-offset-4">
                                    Registrarse
                                </a>
                            </div>
                        </Form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

export async function loader({ request }: LoaderFunctionArgs) {
    const result = await ifLoggedIn(request, async () => redirect("/home"));
    return result?.response ?? null;
}

export async function action({ request }: ActionFunctionArgs) {
    const formData = await request.formData();
    const email = formData.get("email");
    const password = formData.get("password");

    if (typeof email !== "string" || typeof password !== "string") {
        return new Response("Invalid form", { status: 400 });
    }
    const response = await dummy_authenticate(email, password);

    if (!response.ok) return response
    const setCookie = response.headers.get("set-cookie");
    console.log(setCookie);
    return new Response(
        JSON.stringify({ message: "Logged in successful" }),
        {
            status: 302,
            headers: {
                location: '/home',
                "Content-Type": "application/json",
                //NOTE: Aca hay que cambiar para enviar los parametros como lo esperan en el back
                ...(setCookie ? { "Set-Cookie": setCookie } : {})
            },
        }
    );
}
