import { fetchUserData } from "~/utils/fetchUser.server";
import { getSession } from "~/utils/commons.server";
import { LoaderFunctionArgs, redirect } from "@remix-run/node";
import { Outlet, useLoaderData } from "@remix-run/react";
import { SidebarInset, SidebarProvider } from "~/components/ui/sidebar";
import { AppSidebar } from "~/components/app-sidebar";
import { SiteHeader } from "~/components/site-header";
import { SectionCards } from "~/components/section-cards";
import { ChartAreaInteractive } from "~/components/chart-area-interactive";
import { DataTable } from "~/components/data-table";
import data from "app/dashboard/data.json";

export async function loader({ request }: LoaderFunctionArgs) {
    const res = await getSession(request);
    if (!res.ok) throw redirect('/login_dummy');
    const userId = await res.json();
    return { userId };
}

export default function Home() {
    const { userId } = useLoaderData<{ userId: { userId: string } | null }>();

    return (
        <div className="flex h-screen w-screen">
            <SidebarProvider
                style={{
                    "--sidebar-width": "calc(var(--spacing) * 72)",
                    "--header-height": "calc(var(--spacing) * 12)",
                } as React.CSSProperties}
            >
                {/* Sidebar fija */}
                <AppSidebar variant="inset" className="fixed left-0 top-0 h-full z-30" />

                {/* Header fija arriba */}
                <SiteHeader />
                <Outlet />

                {/* Contenido principal desplazable */}
            </SidebarProvider>
        </div>
    );
}
