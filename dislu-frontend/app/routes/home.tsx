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
import ThemeToggleButton from "~/components/themeToggleButton";

export async function loader({ request }: LoaderFunctionArgs) {
    const res = await getSession(request);
    if (!res.ok) throw redirect("/login_dummy");
    let userData = await fetchUserData(request);
    userData = await userData.json();
    return { userData };
}

export default function Home() {
    const { userData } = useLoaderData<{ userData: UserData }>();

    return (
        <div className="flex h-screen w-screen">
            <SidebarProvider>
                {/* Sidebar fija */}
                <AppSidebar userData={userData} />

                {/* Layout derecho */}
                <SidebarInset>
                    {/* Header */}
                    <header className="flex h-10 shrink-0 items-center gap-2 border-b px-4 bg-background-light dark:bg-background-dark">
                        <SidebarTrigger className="-ml-1 text-text-light dark:text-text-dark" />
                        <Separator
                            orientation="vertical"
                            className="mr-2 data-[orientation=vertical]:h-4"
                        />
                    </header>

                    {/* Contenido scrollable con fondo dinámico */}
                    <main className="flex-1 overflow-y-auto bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark">
                        <Outlet />
                    </main>
                </SidebarInset>
            </SidebarProvider>
        </div>
    );
}
