import { ActionFunctionArgs } from "@remix-run/node"
import { SignupForm } from "app/components/signup"
import { LoaderFunctionArgs } from "@remix-run/node"
import { InstitutionData } from "~/utils/types.server"
import { fetchInstitutions } from "~/utils/institution.server"
import { useLoaderData, useActionData, useNavigate } from "@remix-run/react"
import { ifLoggedIn } from "~/utils/commons.server"
import { redirect } from "@remix-run/react"
import { useEffect, useState } from "react"
import { Action } from "sonner"
import { dummy_register } from "~/utils/auth.server"

export default function _Signup() {

    const data = useActionData<typeof action>();
    const { institutionsData } = useLoaderData<{ institutionsData: InstitutionData[] }>();
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setTimeout(() => {
            navigate(data?.navigateTo); // redirect after 2 seconds
        }, 2000);
        return () => clearTimeout(timer);
    }, [data]);
    return (
        <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
            <div className="w-full max-w-sm">
                <SignupForm logo={{
                    url: "",
                    src: "",
                    alt: "",
                    title: undefined,
                }} institutionsData={institutionsData}
                />
                {data?.error ? (
                    <div style={{ color: "red", marginBottom: "1rem" }}>
                        {data.error}
                    </div>
                ) : data?.message ? (
                    <div style={{ color: "green", marginBottom: "1rem" }}>
                        {data.message}
                    </div>
                ) : null}

            </div>
        </div>
    )
}

export async function action({ request }: ActionFunctionArgs) {
    const formData = await request.formData();
    const userData = Object.fromEntries(formData);
    if (formData.get("password") != formData.get("password_confirmation")) {
        return new Response(JSON.stringify({ error: "Las passwords no son iguales" }), {
            status: 400,
            headers: {
                "Content-Type": "application/json",
            },
        });
    }


    const response = await dummy_register(request, JSON.stringify(userData));

    if (!response.ok) {
        return response.json();
    }

    const user_id = (await response.json());
    console.log("Se creo un nuevo usuario con id " + user_id.id);

    return new Response(
        JSON.stringify({ message: "Te has registrado exitosamente", redirectTo: "/dummy_login" }),
        {
            status: 201,
            headers: {
                "Content-Type": "application/json",
            },
        }
    );
    ;
}
export async function loader({ request }: LoaderFunctionArgs) {

    const result = await ifLoggedIn(request, async () => redirect("/home"));
    if (result?.response) { return result.response }
    const institutionsData: InstitutionData[] = await (await fetchInstitutions(request)).json();
    console.log(institutionsData);
    return { institutionsData }
}
