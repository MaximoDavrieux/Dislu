import { fetchUserData } from "~/utils/fetchUser.server";
import { getSession } from "~/utils/commons.server";
import { LoaderFunctionArgs, redirect } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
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

                {/* Contenido principal desplazable */}
                <SidebarInset>
                    <div className="flex flex-1 flex-col pt-[var(--header-height)] pl-[var(--sidebar-width)] overflow-auto">
                        <div className="@container/main flex flex-1 flex-col gap-2">
                            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                                <SectionCards />
                                <div className="px-4 lg:px-6">
                                    <ChartAreaInteractive />
                                </div>
                                <DataTable data={data} />
                            </div>
                        </div>
                    </div>
                </SidebarInset>
            </SidebarProvider>
        </div>
    );
}
