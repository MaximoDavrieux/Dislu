import { Link, useLoaderData } from "@remix-run/react"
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
import { Card } from "~/components/ui/card"
import { LoaderFunctionArgs } from "@remix-run/node"
export async function loader({ request, params }: LoaderFunctionArgs) {
    const messages: Message[] = [{
        conversation_actor: "user",
        message: "Hola"
    },
    {
        conversation_actor: "model",
        message: "Hola, como estas?"
    }
    ];
    return { messages };
}

type Message = {
    conversation_actor: string,
    message: string
}

function MessagesHistory({ messages }: { messages: Message[] }) {
    console.log(messages);
    return (

        <div className="">
            {messages?.map((message, index) => {
                if (message.conversation_actor == "user") {
                    return (
                        <div key={index} className="flex items-start gap-4 mt-4">
                            <Avatar className="w-6 h-6 border">
                                <AvatarImage src="/placeholder-user.jpg" />
                                <AvatarFallback>YO</AvatarFallback>
                            </Avatar>
                            <div className="grid gap-1">
                                <div className="font-bold">You</div>
                                <div className="prose text-text-light/80 dark:text-text-dark/80">
                                    <p>
                                        {message.message}
                                    </p>
                                </div>
                            </div>
                        </div>

                    )
                }
                else
                    if (message.conversation_actor == "model") {
                        return (
                            <div key={index} className="flex items-start gap-4">
                                <Avatar className="w-6 h-6 border">
                                    <AvatarImage src="/placeholder-user.jpg" />
                                    <AvatarFallback>EU</AvatarFallback>
                                </Avatar>
                                <div className="grid gap-1">
                                    <div className="font-bold">Chatbot</div>
                                    <div className="prose text-text-light/80 dark:text-text-dark/80">
                                        <p>
                                            {message.message}
                                        </p>
                                    </div>

                                </div>
                            </div>

                        )
                    }
                return null

            })
            }
        </div>
    )
}

export default function ChatPage() {
    const { messages } = useLoaderData<{ messages: Message[] }>();

    console.log(messages);
    return (
        <Card className="absolute bottom-4 right-4 z-50    grid  min-h-md w-md bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark">
            <div className="flex flex-col">
                <div className="flex flex-col items-start flex-1 max-w-2xl gap-8 px-4 mx-auto">
                    <MessagesHistory messages={messages} />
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
                    {/*
                    <p className="text-xs font-medium text-center text-neutral-700 dark:text-neutral-400">
                        El chatbot esta en beta. Puede contener errores.
                    </p>
                    */}
                </div>

            </div>

        </Card>
    )
}
