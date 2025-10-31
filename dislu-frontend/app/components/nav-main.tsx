import { type LucideIcon } from "lucide-react"
import { Link } from "@remix-run/react"
import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuItem,
} from "~/components/ui/sidebar"

export function NavMain({
                            items,
                            collapsed = false,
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
                <SidebarMenu>
                    {items.map((item) => (
                        <SidebarMenuItem key={item.title || item.url}>
                            {item.title && item.url ? (
                                <Link
                                    to={item.url}
                                    className={`group relative flex items-center transition-all duration-200
                                        ${collapsed ? "justify-center w-full p-3" : "justify-start gap-3 px-3 py-2"}
                                        rounded-lg hover:bg-muted/60 dark:hover:bg-muted/40`}
                                    title={collapsed ? item.title : undefined}
                                >
                                    {item.icon && (
                                        <item.icon
                                            className="w-7 h-7 flex-shrink-0 text-muted-foreground group-hover:text-foreground"
                                        />
                                    )}
                                    {!collapsed && (
                                        <span className="truncate text-sm font-medium">
                                            {item.title}
                                        </span>
                                    )}
                                </Link>
                            ) : (
                                item.button
                            )}
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    )
}
