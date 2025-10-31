import {
    LogOutIcon,
    MoreVerticalIcon,
    UserCircleIcon,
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
    DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu"
import {
    SidebarMenu,
    SidebarMenuItem,
} from "~/components/ui/sidebar"

export function NavUser({
                            user,
                            collapsed = false,
                        }: {
    user: {
        name: string
        email: string
        profile_picture: string
    }
    collapsed?: boolean
}) {
    const submit = useSubmit()

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            className={`flex items-center transition-all duration-200 rounded-lg
                                ${collapsed ? "justify-center w-full p-3" : "justify-start gap-3 px-3 py-2 w-full"}
                                hover:bg-muted/60 dark:hover:bg-muted/40`}
                            title={collapsed ? user.name : undefined}
                        >
                            <Avatar className="h-9 w-9 flex-shrink-0 rounded-lg">
                                <AvatarImage src={user.profile_picture} alt={user.name} />
                                <AvatarFallback className="rounded-lg">CN</AvatarFallback>
                            </Avatar>
                            {!collapsed && (
                                <div className="grid flex-1 text-left text-sm leading-tight">
                                    <span className="truncate font-medium">{user.name}</span>
                                    <span className="truncate text-xs text-muted-foreground">{user.email}</span>
                                </div>
                            )}
                            {!collapsed && <MoreVerticalIcon className="ml-auto size-4" />}
                        </button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg bg-background-light dark:bg-background-dark shadow-lg"
                        side="right"
                        align="end"
                        sideOffset={4}
                    >
                        <DropdownMenuGroup>
                            <Link to="/home/profile">
                                <DropdownMenuItem className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-muted/50 dark:hover:bg-muted/30 cursor-pointer">
                                    <UserCircleIcon />
                                    Account
                                </DropdownMenuItem>
                            </Link>
                        </DropdownMenuGroup>

                        <Form method="post" action="/logout">
                            <DropdownMenuItem
                                onClick={() => submit(null, { method: "post", action: "/logout" })}
                                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-muted/50 dark:hover:bg-muted/30 cursor-pointer"
                            >
                                <LogOutIcon />
                                Log out
                            </DropdownMenuItem>
                        </Form>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    )
}
