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
import ThemeToggleButton from "./themeToggleButton"

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "~/components/ui/sidebar"
import { UserData } from "~/utils/types.server"

const data = {
    user: {
        name: "pepito",
        email: "pepito@gmail.com",
        avatar: "/logo-dark.png",
    },
    navMain: [
        { title: "Inicio", url: "/home", icon: HouseIcon },
        { title: "Crear curso", url: "/home/courses/create", icon: LayoutDashboardIcon },
        { title: "Buscar Cursos", url: "/home/courses/search", icon: ListIcon },
        { title: "Administrar institucion", url: "/home/institution/admin", icon: UniversityIcon },
    ],
    /*navClouds: [
        {
            title: "Capture",
            icon: CameraIcon,
            isActive: true,
            url: "#",
            items: [
                { title: "Active Proposals", url: "#" },
                { title: "Archived", url: "#" },
            ],
        },
        {
            title: "Proposal",
            icon: FileTextIcon,
            url: "#",
            items: [
                { title: "Active Proposals", url: "#" },
                { title: "Archived", url: "#" },
            ],
        },
        {
            title: "Prompts",
            icon: FileCodeIcon,
            url: "#",
            items: [
                { title: "Active Proposals", url: "#" },
                { title: "Archived", url: "#" },
            ],
        },
    ],
    navSecondary: [
        { title: "Settings", url: "#", icon: SettingsIcon },
        { title: "Get Help", url: "#", icon: HelpCircleIcon },
        { title: "Search", url: "#", icon: SearchIcon },
    ],
    documents: [
        { name: "Data Library", url: "#", icon: DatabaseIcon },
        { name: "Reports", url: "#", icon: ClipboardListIcon },
        { name: "Word Assistant", url: "#", icon: FileIcon },
    ],*/
}

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
    userData: UserData
}

export function AppSidebar({ userData, ...props }: AppSidebarProps) {
    const [collapsed] = React.useState(false)

    return (
        <Sidebar
            collapsible="icon" // modo mini sidebar
            className={`flex flex-col transition-all duration-300 ${
                collapsed ? "w-20" : "w-64"
            }`}
            {...props}
        >
            {/* --- Header con logo --- */}
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild className="data-[slot=sidebar-menu-button]:!p-1.5">
                            <a href="/home" className="flex items-center gap-2">
                                <img
                                    src="/logo-light.png"
                                    alt="Dislu Logo Light"
                                    className={`h-5 w-5 dark:hidden ${collapsed ? "hidden" : "block"}`}
                                />
                                <img
                                    src="/logo-dark.png"
                                    alt="Dislu Logo Dark"
                                    className={`h-5 w-5 hidden dark:block ${collapsed ? "hidden" : "block"}`}
                                />
                                <span className={`text-base font-semibold ${collapsed ? "hidden" : "inline"}`}>
                                    Dislu
                                </span>
                            </a>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            {/* --- Contenido principal de navegación --- */}
            <SidebarContent className="flex-1">
                <NavMain items={data.navMain} collapsed={collapsed} />
                {/* Mantener comentados si los necesitas */}
                {/* <NavDocuments items={data.documents}/> */}
                {/* <NavSecondary items={data.navSecondary} className="mt-auto"/> */}
            </SidebarContent>

            {/* --- Footer: toggle de tema y usuario --- */}
            <SidebarFooter className="px-2 flex flex-col items-center gap-2">
                <ThemeToggleButton />
                <NavUser user={userData} collapsed={collapsed} />
            </SidebarFooter>


        </Sidebar>
    )
}
