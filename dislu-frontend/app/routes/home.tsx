import { fetchUserData } from "~/utils/fetchUser.server";
import { getSession } from "~/utils/commons.server";
import { LoaderFunctionArgs, redirect } from "@remix-run/node";
import { Outlet, useLoaderData } from "@remix-run/react";
import { SidebarInset, SidebarProvider, SidebarTrigger, } from "~/components/ui/sidebar";
import { Separator } from "~/components/ui/separator";
import { AppSidebar } from "~/components/app-sidebar";

export async function loader({ request }: LoaderFunctionArgs) {
    const res = await getSession(request);
    if (!res.ok) throw redirect('/login_dummy');
    let userData = await fetchUserData(request);
    userData = await userData.json();
    return { userData };
}
export type UserData = {
    id: string,
    institution_id: string,
    name: string,
    surname: string,
    email: string,
    avatar: string,
}

export default function Home() {
    const { userData } = useLoaderData<{ userData: UserData }>();

    return (
        <div className="flex h-screen w-screen">
            <SidebarProvider
            >
                {/* Sidebar fija */}
                <AppSidebar userData={userData} />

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
