import * as React from "react"
import { ListIcon, HouseIcon, UniversityIcon, ChevronLeftIcon } from "lucide-react"

import { NavMain } from "~/components/nav-main"
import { NavUser } from "~/components/nav-user"
import ThemeToggleButton from "./themeToggleButton"
import { cn } from "~/lib/utils"

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarTrigger,
    useSidebar,
} from "~/components/ui/sidebar"
import { UserData } from "~/utils/types.server"

const data = {
    user: {
        name: "pepito",
        email: "pepito@gmail.com",
        avatar: "/logo-dark.png",
    },
    navMain: [
        {
            title: "Inicio",
            url: "/home",
            icon: HouseIcon,
        },
        {
            title: "Buscar Cursos",
            url: "/home/courses/search",
            icon: ListIcon,
        },
        ,
    ],
}

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
    userData: UserData
}

export function AppSidebar({ userData, ...props }: AppSidebarProps) {
    const { state } = useSidebar()
    const collapsed = state === "collapsed"
    console.log(userData.is_admin)
    if (userData.is_admin)
        data.navMain.push({
            title: "Administrar institucion",
            url: "/home/institution/admin",
            icon: UniversityIcon,
        })
    return (
        <Sidebar
            collapsible="icon"
            className="flex flex-col relative transition-all duration-300"
            {...props}
        >
            {/* Header con logo */}
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            asChild
                            className="!p-0 w-full h-20 hover:bg-transparent focus:bg-transparent active:bg-transparent"
                        >
                            <a
                                href="/home"
                                className="flex items-center justify-center gap-2 w-full h-full px-2"
                            >
                                <img
                                    src="/logo-light.png"
                                    alt="Dislu Logo Light"
                                    className="h-14 w-auto dark:hidden"
                                />
                                <img
                                    src="/logo-dark.png"
                                    alt="Dislu Logo Dark"
                                    className="h-14 w-auto hidden dark:block"
                                />
                                <span
                                    className={`text-5xl font-bold transition-opacity duration-300 ${collapsed ? "hidden" : "inline"
                                        }`}
                                >
                                    Dislu
                                </span>
                            </a>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            {/* Contenido principal de navegación */}
            <SidebarContent className="flex-1 flex flex-col gap-2 transition-width duration-300">
                <NavMain
                    items={data.navMain}
                    collapsed={collapsed}
                    renderIcon={(Icon) => (
                        <span className="flex items-center justify-center w-12 h-12 flex-shrink-0">
                            <Icon className="w-7 h-7 flex-shrink-0 transition-all duration-300" />
                        </span>
                    )}
                />

            </SidebarContent>




            {/* Footer: toggle de tema y usuario */}
            <SidebarFooter className="px-2 flex flex-col items-center gap-2 relative">
                <ThemeToggleButton />
                <NavUser user={userData} collapsed={collapsed} />
            </SidebarFooter>

            {/* Botón circular centrado verticalmente con animación de flecha */}
            <SidebarTrigger
                className="absolute right-[-14px] top-1/2 -translate-y-1/2 z-10 rounded-full bg-primary text-primary-foreground shadow-md hover:bg-primary/90 transition-transform duration-300"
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
}
