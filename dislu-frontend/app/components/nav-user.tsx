import {
    BellIcon,
    CreditCardIcon,
    LogOutIcon,
    UserCircleIcon,
    MoreVerticalIcon,
} from "lucide-react"
import { Link, Form, useSubmit } from "@remix-run/react"
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "~/components/ui/avatar"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu"
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "~/components/ui/sidebar"
import { Button } from "./ui/button"

export function NavUser({
    user,
    collapsed = false, // recibe estado del sidebar
}: {
    user: {
        name: string
        email: string
        profile_picture: string;
    }
    collapsed?: boolean

}) {
    const submit = useSubmit();
    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton
                            size="lg"
                            className={`data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground !h-12 w-full ${collapsed ? "flex justify-center items-center" : ""} group-data-[collapsible=icon]:!h-12 group-data-[collapsible=icon]:!w-full`}
                            tooltip={collapsed ? user.name : undefined} // tooltip solo en mini
                        >
                            <Avatar className="h-12 w-12 rounded-bl-full">
                                <AvatarImage src={user.profile_picture} alt={user.name} />
                                <AvatarFallback className="rounded-lg">CN</AvatarFallback>
                            </Avatar>
                            {!collapsed && (
                                <div className="ml-2 grid flex-1 text-left text-sm leading-tight">
                                    <span className="truncate font-medium">{user.name}</span>
                                    <span className="truncate text-xs text-muted-foreground">
                                        {user.email}
                                    </span>
                                </div>
                            )}
                            {!collapsed && <MoreVerticalIcon className="ml-auto size-4" />}
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg bg-background-light dark:bg-background-dark shadow-lg"
                        side="right"
                        align="end"
                        sideOffset={4}
                    >
                        {/*
                        <DropdownMenuLabel className="p-0 font-normal">
                            <div className="flex items-center gap-2 px-3 py-2 text-left text-sm">
                                <Avatar className="h-8 w-8 rounded-lg">
                                    <AvatarImage src={user.profile_picture} alt={user.name} />
                                    <AvatarFallback className="rounded-lg">CN</AvatarFallback>
                                </Avatar>
                                <div className="grid flex-1 text-left text-sm leading-tight">
                                    <span className="truncate font-medium">{user.name}</span>
                                    <span className="truncate text-xs text-muted-foreground">
                                        {user.email}
                                    </span>
                                </div>
                            </div>
                        </DropdownMenuLabel>

                        <DropdownMenuSeparator />

                        */}
                        <DropdownMenuGroup>
                            <Link to="/home/profile">
                                <DropdownMenuItem className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-muted/50 dark:hover:bg-muted/30 cursor-pointer">
                                    <UserCircleIcon />
                                    Cuenta
                                </DropdownMenuItem>
                            </Link>
                        </DropdownMenuGroup>

                        <DropdownMenuSeparator />

                        <Form method="post" action="/logout">
                            <DropdownMenuItem onClick={() => submit(null, { method: "post", action: "/logout" })}
                                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-muted/50 dark:hover:bg-muted/30 cursor-pointer">
                                <LogOutIcon />
                                Cerrar sesion
                            </DropdownMenuItem>
                        </Form>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    )
}
