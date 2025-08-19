import {Form, redirect, useActionData} from "@remix-run/react"
import {dummy_authenticate} from "~/utils/auth.server";
import {useEffect} from "react";
import {ifLoggedIn} from "~/utils/commons.server";
import {ActionFunctionArgs, LoaderFunctionArgs} from "@remix-run/node";
import {LoginForm} from "app/components/login-form"

export default function Login() {
    const data = useActionData<typeof action>();

    console.log(data);


    return (
        <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
            <div className="w-full max-w-sm">
                <LoginForm/>
            </div>
        </div>
    )
}

export async function loader({request}: LoaderFunctionArgs) {
    const result = await ifLoggedIn(request, async () => redirect("/home"));
    return result?.response ?? null;
}

export async function action({request}: ActionFunctionArgs) {
    const formData = await request.formData();
    const email = formData.get("email");
    const password = formData.get("password");

    if (typeof email !== "string" || typeof password !== "string") {
        return new Response("Invalid form", {status: 400});
    }
    const response = await dummy_authenticate(email, password);

    if (!response.ok) return response
    const setCookie = response.headers.get("set-cookie");
    console.log(setCookie);
    return new Response(
        JSON.stringify({message: "Logged in successful"}),
        {
            status: 302,
            headers: {
                location: '/home',
                "Content-Type": "application/json",
                ...(setCookie ? {"Set-Cookie": setCookie} : {})
            },
        }
    );
}
