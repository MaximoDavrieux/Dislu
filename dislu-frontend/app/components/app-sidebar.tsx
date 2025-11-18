import * as React from "react"
import {
    LayoutDashboardIcon,
    ListIcon,
    HouseIcon,
    UsersIcon,
    UniversityIcon,
    ChevronLeftIcon
} from "lucide-react"

import { NavMain } from "~/components/nav-main"
import { NavUser } from "~/components/nav-user"
import ThemeToggleButton from "./themeToggleButton"

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarTrigger,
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
    navMainAdmin: [
        { title: "Mis Cursos", url: "/home", icon: HouseIcon },
        { title: "Crear curso", url: "/home/courses/create", icon: LayoutDashboardIcon },
        { title: "Buscar Cursos", url: "/home/courses/search", icon: ListIcon },
        { title: "Administrar institución", url: "/home/institution/admin", icon: UniversityIcon },
    ],
    navMainUser: [
        { title: "Mis Cursos", url: "/home", icon: HouseIcon },
        { title: "Buscar Cursos", url: "/home/courses/search", icon: ListIcon },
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

export const AppSidebar = React.memo(function AppSidebar({ userData, ...props }: AppSidebarProps) {
    const [collapsed, setCollapsed] = React.useState(false)
    
    // Memoizar la navegación basada en el rol del usuario
    const showNav = React.useMemo(() => {
        return userData.is_admin ? data.navMainAdmin : data.navMainUser;
    }, [userData.is_admin]);
    return (
        <Sidebar
            collapsible="icon" // modo mini sidebar
            className={`flex flex-col transition-all duration-300`}
            {...props}
        >
            {/* --- Header con logo --- */}
            <SidebarHeader className="h-20">
                <SidebarMenu className="h-20">
                    <SidebarMenuItem className="flex justify-center items-center group-data-[collapsible=icon]:!w-auto group-data-[collapsible=icon]:!h-20">
                        <SidebarMenuButton
                            asChild
                            className="h-20 hover:bg-transparent !p-0 group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:!size-auto"
                        >
                            <a
                                href="/home"
                                className={`flex items-center justify-center w-full gap-2`}
                            >

                                <img
                                    src="/logo-light.png"
                                    alt="Dislu Logo Light"
                                    className="h-12 w-auto dark:hidden transition-none"
                                />
                                <img
                                    src="/logo-dark.png"
                                    alt="Dislu Logo Dark"
                                    className="h-12 w-auto hidden dark:block transition-none"
                                />
                                <span className={collapsed ? "hidden" : "inline text-5xl font-extrabold"}>
                                    Dislu
                                </span>

                            </a>
                        </SidebarMenuButton>
                    </SidebarMenuItem>

                </SidebarMenu>
            </SidebarHeader>

            {/* --- Contenido principal de navegación --- */}
            <SidebarContent className="flex-1">
                <NavMain items={showNav} collapsed={collapsed} />

                {/* Mantener comentados si los necesitas */}
                {/* <NavDocuments items={data.documents}/> */}
                {/* <NavSecondary items={data.navSecondary} className="mt-auto"/> */}
            </SidebarContent>

            {/* --- Footer: toggle de tema y usuario --- */}
            <SidebarFooter className="px-2 flex flex-col items-center gap-2">
                <ThemeToggleButton />
                <NavUser user={userData} collapsed={collapsed} />
            </SidebarFooter>
            <SidebarTrigger
                onClick={() => setCollapsed((collapsed) => !collapsed)}
                className="absolute right-[-14px] top-1/2 -translate-y-1/2 z-10 rounded-full bg-primary text-primary-foreground hover:text-primary-foreground shadow-md hover:bg-primary/90 transition-transform duration-300"
                icon={
                    <ChevronLeftIcon
                        className={`h-4 w-4 transform transition-transform duration-300 ease-in-out
                            ${collapsed ? "rotate-180 scale-110" : "rotate-0 scale-100"}`}
                    />
                }
                aria-label="Toggle sidebar"
            />

        </Sidebar>
    )
});
