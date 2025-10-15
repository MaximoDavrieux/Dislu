import { LoaderFunctionArgs } from "@remix-run/node";
import { Outlet, useLoaderData, useRouteError } from "@remix-run/react";
import { checkInstitutionAdmin } from "~/utils/institution.server";
import {
    NavigationMenu,
    NavigationMenuList,
    NavigationMenuItem,
    NavigationMenuTrigger,
    NavigationMenuContent,
    NavigationMenuLink

} from "~/components/ui/navigation-menu"
import { Link } from "@remix-run/react";
import { navigationMenuTriggerStyle } from "~/components/ui/navigation-menu";
import { isRouteErrorResponse } from "@remix-run/react";
import { ToggleGroupItem, ToggleGroup } from "~/components/ui/toggle-group";
import { useLocation } from "@remix-run/react";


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
    const location = useLocation();
    const path = location.pathname;
    let currentTab: string = "info";
    if (path.includes("/courses")) currentTab = "courses";
    else if (path.includes("/users")) currentTab = "users";

    return (
        <div className="@container/main ">
            <h3 className="mt-2 ml-2 text-xl font-bold"> Panel de administracion </h3>
            <div className="text-center mt-5">
                <h1 className="text-2xl font-bold">{institution_data.name}</h1>
            </div>
            <ToggleGroup
                type="single"
                value={currentTab}
                className="justify-end mr-5"
            >
                <ToggleGroupItem value="info" asChild >
                    <Link to={"/home/institution/admin"}>Informacion general</Link>
                </ToggleGroupItem>
                <ToggleGroupItem value="courses" asChild>
                    <Link to={"./courses"}>Cursos</Link>
                </ToggleGroupItem>
                <ToggleGroupItem value="users" asChild>
                    <Link to={"./users"}>Usuarios</Link>
                </ToggleGroupItem>
                <ToggleGroupItem value="integraciones" asChild>
                    <Link to={"./integrations"}>Integraciones</Link>
                </ToggleGroupItem>
                <ToggleGroupItem value="integraciones" asChild>
                    <Link to={"./integrationsAux"}>Integraciones pago</Link>
                </ToggleGroupItem>


            </ToggleGroup>
            <div className="ml-5 mr-5">
                <Outlet />
            </div>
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









