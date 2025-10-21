import * as React from "react"
import {
    LayoutDashboardIcon,
    ListIcon,
    HouseIcon,
    UsersIcon,
    UniversityIcon
} from "lucide-react"

import { NavMain } from "~/components/nav-main"
import { NavUser } from "~/components/nav-user"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "~/components/ui/sidebar"
import { UserData } from "~/utils/types.server";
import ThemeToggleButton from "./themeToggleButton"

const data = {
    user: {
        name: "pepito",
        email: "pepito@gmail.com",
        avatar: "/logo-dark.png",
    },
    //TODO: Renderisar esto segun los permisos del user
    navMain: [
        {
            title: "Inicio",
            url: "/home",
            icon: HouseIcon,
        },
        {
            title: "Crear curso",
            url: "/home/courses/create",
            icon: LayoutDashboardIcon,
        },
        {
            title: "Buscar Cursos",
            url: "/home/courses/search",
            icon: ListIcon,
        },
        {
            title: "Administrar institucion",
            url: "/home/institution/admin",
            icon: UniversityIcon
        }

    ],
    /*navClouds: [
        {
            title: "Capture",
            icon: CameraIcon,
            isActive: true,
            url: "#",
            items: [
                {
                    title: "Active Proposals",
                    url: "#",
                },
                {
                    title: "Archived",
                    url: "#",
                },
            ],
        },
        {
            title: "Proposal",
            icon: FileTextIcon,
            url: "#",
            items: [
                {
                    title: "Active Proposals",
                    url: "#",
                },
                {
                    title: "Archived",
                    url: "#",
                },
            ],
        },
        {
            title: "Prompts",
            icon: FileCodeIcon,
            url: "#",
            items: [
                {
                    title: "Active Proposals",
                    url: "#",
                },
                {
                    title: "Archived",
                    url: "#",
                },
            ],
        },
    ],
    navSecondary: [
        {
            title: "Settings",
            url: "#",
            icon: SettingsIcon,
        },
        {
            title: "Get Help",
            url: "#",
            icon: HelpCircleIcon,
        },
        {
            title: "Search",
            url: "#",
            icon: SearchIcon,
        },
    ],
    documents: [
        {
            name: "Data Library",
            url: "#",
            icon: DatabaseIcon,
        },
        {
            name: "Reports",
            url: "#",
            icon: ClipboardListIcon,
        },
        {
            name: "Word Assistant",
            url: "#",
            icon: FileIcon,
        },
    ],*/
}
interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
    userData: UserData;
}
export function AppSidebar({ userData, ...props }: AppSidebarProps) {
    return (
        <Sidebar collapsible="offcanvas" {...props}>
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            asChild
                            className="data-[slot=sidebar-menu-button]:!p-1.5"
                        >
                            <a href="/home">
                                <img
                                    src="/logo-light.png"
                                    alt="Dislu Logo Dark"
                                    className="h-5 w-5 dark:hidden" />
                                <img
                                    src="/logo-dark.png"
                                    alt="Dislu Logo Dark"
                                    className="h-5 w-5 hidden dark:block" />

                                <span className="text-base font-semibold">Dislu</span>

                            </a>
                        </SidebarMenuButton>

                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <NavMain items={data.navMain} />
                {/* <NavDocuments items={data.documents}/>
                <NavSecondary items={data.navSecondary} className="mt-auto"/>*/}
            </SidebarContent>
            <SidebarFooter className="px-2 flex flex-col items-start gap-2">
                <ThemeToggleButton />
                <NavUser user={userData} />
            </SidebarFooter>
        </Sidebar>
    )
}
