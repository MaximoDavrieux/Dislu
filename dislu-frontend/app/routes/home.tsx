import { fetchUserData } from "~/utils/user.server";
import { getSession } from "~/utils/commons.server";
import { LoaderFunctionArgs, redirect } from "@remix-run/node";
import { Outlet, useLoaderData } from "@remix-run/react";
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from "~/components/ui/sidebar";
import { Separator } from "~/components/ui/separator";
import { AppSidebar } from "~/components/app-sidebar";
import { UserData } from "~/utils/types.server";

// Cache en memoria del cliente para datos del usuario
let userDataCache: { userData: UserData; timestamp: number } | null = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

export async function loader({ request }: LoaderFunctionArgs) {
    const res = await getSession(request);
    if (!res.ok) throw redirect("/login");
    let userData = await fetchUserData(request);
    userData = await userData.json();
    return { userData };
}

// clientLoader se ejecuta en el navegador y puede usar cache
export async function clientLoader({ request, serverLoader }: any) {
    // Si hay cache válido, usarlo
    if (userDataCache && Date.now() - userDataCache.timestamp < CACHE_DURATION) {
        return userDataCache;
    }
    
    // Si no hay cache, obtener del servidor
    const data = await serverLoader();
    
    // Guardar en cache
    userDataCache = {
        userData: data.userData,
        timestamp: Date.now()
    };
    
    return data;
}

// Habilitar hidratación para usar clientLoader
clientLoader.hydrate = true;

export default function Home() {
    const { userData } = useLoaderData<{ userData: UserData }>();

    return (
        <div className="flex h-screen w-screen">
            <SidebarProvider>
                {/* Sidebar fija */}
                <AppSidebar userData={userData} />

                {/* Layout derecho */}
                <SidebarInset>
                    {/* Contenido scrollable con fondo dinámico */}
                    <main className="flex-1 overflow-y-auto bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark">
                        <Outlet />
                    </main>
                </SidebarInset>
            </SidebarProvider>
        </div>
    );
}
