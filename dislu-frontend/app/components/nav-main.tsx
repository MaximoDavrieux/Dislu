import { MailIcon, PlusCircleIcon, type LucideIcon } from "lucide-react"
import { Link } from "@remix-run/react"
import { Button } from "~/components/ui/button"
import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "~/components/ui/sidebar"

export function NavMain({
                            items,
                            collapsed = false, // recibe el estado del sidebar
                        }: {
    items: {
        title?: string
        url?: string
        icon?: LucideIcon
        button?: React.ReactNode
    }[]
    collapsed?: boolean
}) {
    return (
        <SidebarGroup>
            <SidebarGroupContent className="flex flex-col gap-2">
                {/* --- Quick Actions o botones rápidos --- */}
                <SidebarMenu>
                    <SidebarMenuItem className="flex items-center gap-2">
                        {/* Ejemplo de botón rápido, se puede descomentar si se necesita */}
                        {/*
            <SidebarMenuButton
              tooltip="Quick Create"
              className="min-w-8 bg-primary text-primary-foreground duration-200 ease-linear hover:bg-primary/90 hover:text-primary-foreground active:bg-primary/90 active:text-primary-foreground"
            >
              <PlusCircleIcon />
              <span>Quick Create</span>
            </SidebarMenuButton>

            <Button
              size="icon"
              className="h-9 w-9 shrink-0 group-data-[collapsible=icon]:opacity-0"
              variant="outline"
            >
              <MailIcon />
              <span className="sr-only">Inbox</span>
            </Button>
            */}
                    </SidebarMenuItem>
                </SidebarMenu>

                {/* --- Menú principal --- */}
                <SidebarMenu>
                    {items.map((item) => (
                        <SidebarMenuItem key={item.title || item.url}>
                            {item.title && item.url ? (
                                <SidebarMenuButton className={`!h-12 w-full ${collapsed ? "flex justify-center items-center" : ""} group-data-[collapsible=icon]:!h-12 group-data-[collapsible=icon]:!w-full`} asChild tooltip={collapsed ? item.title : undefined}>
                                    <Link
                                        to={item.url}
                                        className="flex font-bold items-center gap-2 px-2 py-1"
                                    >
                                        {item.icon && <item.icon />}
                                        {!collapsed && <span>{item.title}</span>}
                                    </Link>
                                </SidebarMenuButton>
                            ) : (
                                item.button
                            )}
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>

                {/* --- Aquí podrían ir secciones adicionales si se necesitara --- */}
                {/*
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton>Extra Item</SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        */}
            </SidebarGroupContent>
        </SidebarGroup>
    )
}
