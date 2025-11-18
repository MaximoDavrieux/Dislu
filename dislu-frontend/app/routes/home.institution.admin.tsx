import { LoaderFunctionArgs } from "@remix-run/node";
import {
    Outlet,
    useLoaderData,
    useLocation,
    Link,
    useRouteError,
} from "@remix-run/react";
import { checkInstitutionAdmin } from "~/utils/institution.server";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { motion, AnimatePresence } from "framer-motion";
import { ErrorScreen } from "~/components/error-screen";

type Institution = {
    id: string;
    name: string;
    domain: string;
};

export async function loader({ request }: LoaderFunctionArgs) {
    const res = await checkInstitutionAdmin(request);
    const response_data: Institution = await res.json();
    if (!res.ok) throw { response_data, status: res.status };
    return { institution_data: response_data };
}

export default function InstitutionAdmin() {
    const { institution_data } = useLoaderData<{ institution_data: Institution }>();
    const location = useLocation();
    const path = location.pathname;

    // Determinar tab activa según la ruta
    let currentTab = "info";
    if (path.endsWith("/courses")) currentTab = "courses";
    else if (path.endsWith("/users")) currentTab = "users";
    else if (path.endsWith("/integrationsAux")) currentTab = "integrations";

    return (
        <div className="@container/main px-6 mx-12 py-4 md:gap-6 md:py-6">
            <div className={`flex flex-row justify-between mt-4 mb-6 py-2 border-b border-[hsl(var(--border))]`}>
                <h2 className={"text-4xl font-bold text-[hsl(var(--foreground))] inline tracking-tight"}>Panel de administración: {institution_data.name}</h2>
            </div>

            <div className="mt-6 mb-6 px-4">
                <Tabs value={currentTab} className="space-y-6">
                    <TabsList className="flex w-full rounded-full bg-muted/30 p-1">
                        <TabsTrigger
                            value="info"
                            asChild
                            className="flex-1 rounded-full px-4 py-2 transition-colors hover:bg-muted/50 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                        >
                            <Link to={"/home/institution/admin"}>Información general</Link>
                        </TabsTrigger>

                        <TabsTrigger
                            value="courses"
                            asChild
                            className="flex-1 rounded-full px-4 py-2 transition-colors hover:bg-muted/50 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                        >
                            <Link to={"./courses"}>Cursos</Link>
                        </TabsTrigger>

                        <TabsTrigger
                            value="users"
                            asChild
                            className="flex-1 rounded-full px-4 py-2 transition-colors hover:bg-muted/50 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                        >
                            <Link to={"./users"}>Usuarios</Link>
                        </TabsTrigger>
                        <TabsTrigger
                            value="integrations"
                            asChild
                            className="flex-1 rounded-full px-4 py-2 transition-colors hover:bg-muted/50 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                        >
                            <Link to={"./integrationsAux"}>Integraciones</Link>
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value={currentTab} className="relative min-h-[200px] ml-5 mr-5">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentTab}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.25, ease: "easeOut" }}
                            >
                                <Outlet />
                            </motion.div>
                        </AnimatePresence>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}

export function ErrorBoundary() {
    const caught = useRouteError();
    return ErrorScreen({ caught });
}
