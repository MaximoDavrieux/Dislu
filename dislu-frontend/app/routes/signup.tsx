import { ActionFunctionArgs } from "@remix-run/node"
import { SignupForm } from "app/components/signup"
import { LoaderFunctionArgs } from "@remix-run/node"
import { InstitutionData } from "~/utils/types.server"
import { fetchInstitutions } from "~/utils/institution.server"
import { useLoaderData, useActionData } from "@remix-run/react"
import { useState } from "react"
import { Action } from "sonner"
import { dummy_register } from "~/utils/auth.server"

export default function _Signup() {

    const data = useActionData<typeof action>();
    const { institutionsData } = useLoaderData<{ institutionsData: InstitutionData[] }>();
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
                {data?.error && (
                    <div style={{ color: "red", marginBottom: "1rem" }}>
                        {data.error}
                    </div>
                )}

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

    const user_id = (await response.json());
    console.log("Se creo un nuevo usuario con id " + user_id.id);

    return new Response(
        JSON.stringify({ message: "Logged in successful" }),
        {
            status: 201,
            headers: {
                location: '/dummy_login',
                "Content-Type": "application/json",
                //NOTE: Aca hay que cambiar para enviar los parametros como lo esperan en el back
            },
        }
    );
    ;
}
export async function loader({ request }: LoaderFunctionArgs) {
    const institutionsData: InstitutionData[] = await (await fetchInstitutions(request)).json();
    console.log(institutionsData);
    return { institutionsData }
}
