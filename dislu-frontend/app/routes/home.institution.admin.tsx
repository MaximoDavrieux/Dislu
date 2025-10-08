import { LoaderFunctionArgs } from "@remix-run/node";
import { Outlet, useLoaderData, useRouteError } from "@remix-run/react";
import { checkInstitutionAdmin } from "~/utils/institution.server";
import { isRouteErrorResponse } from "@remix-run/react";


type institution = {
    id: string,
    name: string,
    domain: string
}

export async function loader({ request }: LoaderFunctionArgs) {
    const res = await checkInstitutionAdmin(request);

    const response_data: institution = await res.json();
    if (!res.ok) throw { response_data, status: res.status };
    console.log("Institution data " + response_data);
    return { institution_data: response_data }

}

export default function InstitutionAdmin() {
    const { institution_data } = useLoaderData<{ institution_data: institution }>();
    return (
        <div className="@container/main ">
            <h2 className="mt-2 ml-2"> Panel de administracion </h2>
            <div className="text-center mt-5">
                <h1 className="text-2xl font-bold">{institution_data.name}</h1>
            </div>
            <Outlet />
        </div>
    )
}

export function ErrorBoundary() {
    const caught = useRouteError();

    if ((caught as any)?.response_data) {
        return (
            <div className="text-center mt-10">
                <h1 className="text-2xl font-bold text-red-500">
                    {(caught as any).response_data?.error}
                </h1>
            </div>)
    }

    return (
        <div className="text-center mt-10">
            <h1 className="text-2xl font-bold text-red-500">Unexpected Error</h1>
            <p>{(caught as Error)?.message}</p>
        </div>
    );
}









