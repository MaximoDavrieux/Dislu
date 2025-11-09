import { Link, useLoaderData } from "@remix-run/react"
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuGroup,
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
import { useEffect, useRef, useState } from "react"
import { Button } from "./ui/button"
import ReactMarkdown from "react-markdown"

type Message = {
    conversation_actor: string,
    message: string
}

function MessagesHistory({ messages }: { messages: Message[] }) {
    console.log("Mensajes " + messages.length);
    return (

        <div >
            {messages?.map((message, index) => {
                if (message.conversation_actor == "user") {
                    return (
                        <>
                            <div className="font-bold justify-end text-right">You</div>
                            <Card className="ml-auto max-w-[80%] p-4 border border-input rounded-2xl shadow-sm">
                                <div key={index} className="flex items-start gap-4 mt-4 justify-end text-right">
                                    {/*<Avatar className="w-6 h-6 border">
                                <AvatarImage src="/placeholder-user.jpg" />
                                <AvatarFallback>YO</AvatarFallback>
                            </Avatar>*/}
                                    <div className="grid gap-1 ">
                                        <div className="prose ">
                                            <p>
                                                <ReactMarkdown>{message.message}</ReactMarkdown>
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        </>
                    )
                }
                else
                    if (message.conversation_actor == "model") {
                        return (
                            <>
                                <div className="font-bold">Dislu</div>
                                <Card className="max-w-[80%] p-4 border border-input rounded-2xl shadow-sm">
                                    <div key={index} className="flex items-start gap-4">
                                        {/*<Avatar className="w-6 h-6 border">
                                    <AvatarImage src="/placeholder-user.jpg" />
                                    <AvatarFallback>EU</AvatarFallback>
                                </Avatar>*/}
                                        <div className="grid gap-1">
                                            <div className="prose ">
                                                <p>
                                                    <ReactMarkdown>{message.message}</ReactMarkdown>
                                                </p>
                                            </div>

                                        </div>
                                    </div>
                                </Card>

                            </>
                        )
                    }
                return null

            })
            }
        </div>
    )
}

type Conversation = {
    id: string,
    user_id: string,
    roadmap_id: string,
    title: string
}
export default function ChatPage({ roadmapId }: { roadmapId: string }) {
    //   const { messages } = useLoaderData<{ messages: Message[] }>();
    const [messages, setMessages] = useState<Message[]>([]);
    const [conversations, setConversations] = useState<Conversation[]>([]);

    const [actual_conversation, setActualConv] = useState<Conversation | null>(null);

    const [message, setMessage] = useState("");
    useEffect(() => {
        if (conversations.length > 0 && !actual_conversation) {
            setActualConv(conversations[0]);
            getConversationMessages(conversations[0].id, 0);
        }
    }, [conversations, actual_conversation]);
    useEffect(() => {
        async function fetchConversations() {
            const res = await fetch(`/chat/conversations/${roadmapId}`);
            const data = await res.json();
            console.log(data);
            setConversations(data.conversations.user_conversations);
        }
        fetchConversations();
    }, [roadmapId]);

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 768) { // change 768 to your breakpoint
                setIsOpen(false);
            }
        };


        // Run once on mount in case screen is already small
        handleResize();

        // Listen to resize events
        window.addEventListener("resize", handleResize);

        // Cleanup listener on unmount
        return () => window.removeEventListener("resize", handleResize);
    }, []);
    async function getConversationMessages(conversation_id: string, index: number) {

        console.log(conversation_id);
        console.log(index);
        const res = await fetch(`/chat/conversation/messages/${conversation_id}`);
        const data = await res.json();

        setActualConv(conversations[index]);
        if (data.messages.messages) {
            const messages: Message[] = data.messages.messages

            console.log("Se recibio estos mensajes" + messages);
            if (messages.length > 0)
                setMessages(messages);
            else setMessages([]);

            return
        }
        setMessages([]);

    }

    async function createConversation() {

        const res = await fetch(`/chat/conversations/${roadmapId}`
            , {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ roadmap_id: roadmapId }),
            });
        const data = await res.json();
        console.log(data);
        const msg = data?.message ?? data?.error;
        if (msg) alert(msg);

    }

    async function sendMessage(user_message: string) {
        if (!message.trim()) return;
        if (!actual_conversation) return;
        const cache_message: Message = {
            conversation_actor: "user",
            message: user_message
        }

        setMessages((prev) => [...prev, cache_message]);
        setMessage("");
        const res = await fetch(`/chat/message`
            , {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ conversation_id: actual_conversation?.id, message: user_message }),
            });
        const data = await res.json();
        const tutor_response: Message = {
            conversation_actor: "model",
            message: data.response_message
        }
        setMessages((prev) => [...prev, tutor_response]);
        const msg = data?.message ?? data?.error;


    }

    const [isOpen, setIsOpen] = useState(false);



    const bottomRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        // Scroll smoothly to the bottom every time messages change
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isOpen])

    return (
        <>
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="fixed bottom-4 right-4 z-50 p-2 rounded-full bg-primary shadow-lg hover:scale-105 transition-transform"
                >
                    {/* Logo según modo claro/oscuro */}
                    <img
                        src="/logo-light.png"
                        alt="Logo"
                        className="w-8 h-8 block dark:hidden"
                    />
                    <img
                        src="/logo-dark.png"
                        alt="Logo"
                        className="w-8 h-8 hidden dark:block"
                    />
                </button>
            )}
            {isOpen && (
                <Card
                    className="absolute bottom-4 right-4 z-50 grid min-h-md max-w-xl
  border border-input bg-background-light dark:bg-background-dark
  text-text-light dark:text-text-dark rounded shadow-sm"
                >
                    {/*<h1> {actual_conversation?.id} </h1>*/}
                    <div className="flex flex-col">
                        <div className="flex justify-end mt-2 ml-2 mr-2 ">
                            <Button className=" w-2xs rounded justify-end"
                                onClick={createConversation}>
                                Crear conversacion

                            </Button>
                            <DropdownMenu >
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline" className="rounded ml-3">Conversaciones
                                        <ChevronDown className="w-5 h-5" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent  className="w-56 z-[9999] rounded" align="start">
                                    <DropdownMenuGroup>
                                        {conversations?.map((conversation, index) => (
                                            <DropdownMenuItem onClick={() =>
                                                getConversationMessages(conversation.id, index)}>
                                                Conversación {conversation.title ? conversation.title + " " + (index + 1) : (index + 1)}
                                            </DropdownMenuItem>
                                        ))}
                                    </DropdownMenuGroup>
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <Button variant="outline" className="bg-transparent w-2xs ml-3 rounded justify-end" onClick={() => setIsOpen(false)}>
                                <ChevronDown className="w-5 h-5" />
                            </Button>


                        </div>
                        <div className="max-h-[400px] overflow-y-auto flex flex-col gap-2 p-4">
                            <MessagesHistory messages={messages} />
                            <div ref={bottomRef} />
                        </div>


                        {/* Input de mensaje */}
                        <div className="max-w-2xl w-full sticky bottom-0 mx-auto py-2 flex flex-col gap-1.5 px-4 bg-background-light dark:bg-background-dark rounded">
                            <div className="relative rounded">
                                <Textarea
                                    placeholder="Escribí tu mensaje"
                                    name="message"
                                    onChange={(e) => setMessage(e.target.value)}
                                    onKeyDown={(e) => {
                                        // If the user presses Enter *without* Shift
                                        if (e.key === "Enter" && !e.shiftKey) {
                                            e.preventDefault(); // Prevent newline
                                            sendMessage(message);
                                        }
                                    }}
                                    value={message}
                                    rows={1}
                                    className="min-h-[48px] rounded resize-none p-4 pr-12 border border-input shadow-sm
              bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark
              placeholder:text-text-light/70 dark:placeholder:text-text-dark/70 roundedrounded"
                                />
                                <button
                                    onClick={() => sendMessage(message)}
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

                </Card>)
            }
        </>
    )
}
