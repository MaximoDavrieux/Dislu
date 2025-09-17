import Link from "next/link"
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
} from "app/components/ui/dropdown-menu"
import { Avatar, AvatarImage, AvatarFallback } from "app/components/ui/avatar"
import { Textarea } from "app/components/ui/textarea"
import {
    Bot,
    Pen,
    ChevronDown,
    Sparkles,
    Zap,
    Send,
} from "lucide-react"

export default function ChatPage() {
    return (
        <div className="grid md:grid-cols-[260px_1fr] min-h-screen w-full bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark">
            {/* Sidebar */}
            <div className="flex-col hidden gap-2 md:flex md:flex-col bg-secondary-light dark:bg-secondary-dark">
                <div className="sticky top-0 p-2">
                    <button className="flex items-center gap-2 w-full px-2 py-2 text-left hover:bg-secondary-light/50 dark:hover:bg-secondary-dark/50 rounded-md">
                        <div className="flex items-center justify-center rounded-full w-7 h-7">
                            <Bot className="w-4 h-4" />
                        </div>
                        <div className="overflow-hidden text-sm grow text-ellipsis whitespace-nowrap">
                            Chatbot
                        </div>
                        <Pen className="w-4 h-4" />
                    </button>
                </div>
                <div className="flex-1 overflow-auto">
                    <div className="grid gap-1 p-2">
                        <div className="px-2 text-xs font-medium text-text-light dark:text-text-dark/70">
                            Conversaciones recientes
                        </div>
                        <Link
                            href="#"
                            className="block p-2 overflow-hidden text-sm truncate rounded-md whitespace-nowrap transition-colors hover:bg-secondary-light/50 dark:hover:bg-secondary-dark/50"
                            prefetch={false}
                        >
                            conv 1
                        </Link>
                        <Link
                            href="#"
                            className="block p-2 overflow-hidden text-sm truncate rounded-md whitespace-nowrap transition-colors hover:bg-secondary-light/50 dark:hover:bg-secondary-dark/50"
                            prefetch={false}
                        >
                            conv 2
                        </Link>
                        <Link
                            href="#"
                            className="block p-2 overflow-hidden text-sm truncate rounded-md whitespace-nowrap transition-colors hover:bg-secondary-light/50 dark:hover:bg-secondary-dark/50"
                            prefetch={false}
                        >
                            conv 3
                        </Link>
                    </div>
                </div>
            </div>

            {/* Área principal del chat */}
            <div className="flex flex-col">
                {/* Header con dropdown */}
                <div className="sticky top-0 p-2 bg-background-light dark:bg-background-dark">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button className="flex items-center gap-1 rounded-xl px-3 h-10 text-lg hover:bg-secondary-light/50 dark:hover:bg-secondary-dark/50">
                                Chatbot{" "}
                                <span className="text-sm text-text-light/70 dark:text-text-dark/70">v1.0</span>
                                <ChevronDown className="w-4 h-4 text-text-light/70 dark:text-text-dark/70" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="max-w-[300px]">
                            <DropdownMenuItem className="items-start gap-2">
                                <Sparkles className="w-4 h-4 mr-2 translate-y-1 shrink-0" />
                                <div>
                                    <div className="font-medium">Chatbot</div>
                                    <div className="text-sm text-text-light/70 dark:text-text-dark/70">

                                    </div>
                                </div>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="items-start gap-2">
                                <Zap className="w-4 h-4 mr-2 translate-y-1 shrink-0" />
                                <div>
                                    <div className="font-medium">Chatbot</div>
                                    <div className="text-sm text-text-light/70 dark:text-text-dark/70">
                                         Chatbot basado en texto para consultas y evaluaciones rápidas
                                    </div>
                                </div>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>

                {/* Mensajes */}
                <div className="flex flex-col items-start flex-1 max-w-2xl gap-8 px-4 mx-auto">
                    {/* Usuario */}
                    <div className="flex items-start gap-4 mt-4">
                        <Avatar className="w-6 h-6 border">
                            <AvatarImage src="/placeholder-user.jpg" />
                            <AvatarFallback>YO</AvatarFallback>
                        </Avatar>
                        <div className="grid gap-1">
                            <div className="font-bold">You</div>
                            <div className="prose text-text-light/80 dark:text-text-dark/80">
                                <p>
                                    mensaje de usuario
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Bot */}
                    <div className="flex items-start gap-4">
                        <Avatar className="w-6 h-6 border">
                            <AvatarImage src="/placeholder-user.jpg" />
                            <AvatarFallback>EU</AvatarFallback>
                        </Avatar>
                        <div className="grid gap-1">
                            <div className="font-bold">Chatbot</div>
                            <div className="prose text-text-light/80 dark:text-text-dark/80">
                                <p>
                                    Respuesta de AI
                                </p>
                            </div>
                            {/* Botones de acción */}
                          {/*  <div className="flex items-center gap-3 py-2">
                                <button className="p-1 text-text-light dark:text-text-dark hover:text-primary-dark dark:hover:text-primary-light">
                                    <Upload className="w-4 h-4" />
                                </button>
                                <button className="p-1 text-text-light dark:text-text-dark hover:text-primary-dark dark:hover:text-primary-light">
                                    <Video className="w-4 h-4" />
                                </button>
                                <button className="p-1 text-text-light dark:text-text-dark hover:text-primary-dark dark:hover:text-primary-light">
                                    <File className="w-4 h-4" />
                                </button>
                                <button className="p-1 text-text-light dark:text-text-dark hover:text-primary-dark dark:hover:text-primary-light">
                                    <Send className="w-4 h-4" />
                                </button>
                                <button className="p-1 text-text-light dark:text-text-dark hover:text-primary-dark dark:hover:text-primary-light">
                                    <Square className="w-4 h-4" />
                                </button>
                            </div>*/}
                        </div>
                    </div>
                </div>

                {/* Input de mensaje */}
                <div className="max-w-2xl w-full sticky bottom-0 mx-auto py-2 flex flex-col gap-1.5 px-4 bg-background-light dark:bg-background-dark">
                    <div className="relative">
                        <Textarea
                            placeholder="Escribí tu mensaje"
                            name="message"
                            rows={1}
                            className="min-h-[48px] rounded-2xl resize-none p-4 pr-12 border border-neutral-400 shadow-sm
              bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark
              placeholder:text-text-light/70 dark:placeholder:text-text-dark/70"
                        />
                        <button
                            type="submit"
                            className="absolute top-1/2 right-4 -translate-y-1/2 p-1 text-text-light dark:text-text-dark hover:text-primary-dark dark:hover:text-primary-light"
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </div>
                    <p className="text-xs font-medium text-center text-neutral-700 dark:text-neutral-400">
                        El chatbot esta en beta. Puede contener errores.
                    </p>
                </div>
            </div>
        </div>
    )
}
