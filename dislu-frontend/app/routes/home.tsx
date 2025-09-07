import { fetchUserData } from "~/utils/fetchUser.server";
import { getSession } from "~/utils/commons.server";
import { LoaderFunctionArgs, redirect } from "@remix-run/node";
import { Outlet, useLoaderData } from "@remix-run/react";
import { SidebarInset, SidebarProvider, SidebarTrigger, } from "~/components/ui/sidebar";
import { Separator } from "~/components/ui/separator";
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
            >
                {/* Sidebar fija */}
                <AppSidebar />

                {/* Header fija arriba */}
                <SidebarInset>
                    <header className="flex h-10 shrink-0 items-center gap-2 border-b px-4">
                        <SidebarTrigger className="-ml-1" />
                        <Separator
                            orientation="vertical"
                            className="mr-2 data-[orientation=vertical]:h-4"
                        />
                    </header>

                    <Outlet />
                </SidebarInset>

            </SidebarProvider>
        </div>
    );
}
