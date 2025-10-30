import { Link, useLoaderData } from "@remix-run/react";
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
} from "app/components/ui/dropdown-menu";
import { Avatar, AvatarImage, AvatarFallback } from "app/components/ui/avatar";
import { Textarea } from "app/components/ui/textarea";
import {
    Bot,
    Pen,
    ChevronDown,
    Sparkles,
    Zap,
    Send,
} from "lucide-react";
import { Card } from "~/components/ui/card";
import React, {
    useEffect,
    useRef,
    useState,
    forwardRef,
    useImperativeHandle,
} from "react";
import { Button } from "./ui/button";
import ReactMarkdown from "react-markdown";

type Message = {
    conversation_actor: string;
    message: string;
};

function MessagesHistory({ messages }: { messages: Message[] }) {
    console.log("Mensajes " + messages.length);
    return (
        <div>
            {messages?.map((message, index) => {
                if (message.conversation_actor == "user") {
                    return (
                        <React.Fragment key={index}>
                            <div className="font-bold justify-end text-right">You</div>
                            <Card className="ml-auto max-w-[80%] p-4">
                                <div className="flex items-start gap-4 mt-4 justify-end text-right">
                                    <div className="grid gap-1">
                                        <div className="prose">
                                            <p>
                                                <ReactMarkdown>{message.message}</ReactMarkdown>
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        </React.Fragment>
                    );
                } else if (message.conversation_actor == "model") {
                    return (
                        <React.Fragment key={index}>
                            <div className="font-bold">Chatbot</div>
                            <Card className="max-w-[80%] p-4">
                                <div className="flex items-start gap-4">
                                    <div className="grid gap-1">
                                        <div className="prose">
                                            <p>
                                                <ReactMarkdown>{message.message}</ReactMarkdown>
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        </React.Fragment>
                    );
                }
                return null;
            })}
        </div>
    );
}

type Conversation = {
    id: string;
    user_id: string;
    roadmap_id: string;
    title: string;
};

// 🔹 ahora el componente acepta ref, pero toda la lógica interna se mantiene igual
const ChatPage = forwardRef(({ roadmapId }: { roadmapId: string }, ref) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [actual_conversation, setActualConv] = useState<Conversation | null>(
        null
    );
    const [message, setMessage] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const bottomRef = useRef<HTMLDivElement | null>(null);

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
            if (window.innerWidth < 768) {
                setIsOpen(false);
            }
        };
        handleResize();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    async function getConversationMessages(conversation_id: string, index: number) {
        const res = await fetch(`/chat/conversation/messages/${conversation_id}`);
        const data = await res.json();
        if (data.messages.messages) {
            const messages: Message[] = data.messages.messages;
            console.log("Se recibio estos mensajes" + messages);
            if (messages.length > 0) setMessages(messages);
            return;
        }
        setMessages([]);
        setActualConv(conversations[index]);
    }

    async function createConversation() {
        const res = await fetch(`/chat/conversations/${roadmapId}`, {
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
        if (!user_message.trim()) return;
        if (!actual_conversation) return;

        const cache_message: Message = {
            conversation_actor: "user",
            message: user_message,
        };
        setMessages((prev) => [...prev, cache_message]);
        setMessage("");

        const res = await fetch(`/chat/message`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                conversation_id: actual_conversation?.id,
                message: user_message,
            }),
        });
        const data = await res.json();
        const tutor_response: Message = {
            conversation_actor: "model",
            message: data.response_message,
        };
        setMessages((prev) => [...prev, tutor_response]);
    }

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isOpen]);

    // 🔹 Exponer método al padre (Materials) para abrir con mensaje prellenado
    useImperativeHandle(ref, () => ({
        openWithMessage: (msg: string) => {
            setIsOpen(true);
            setMessage(msg);
        },
    }));

    return (
        <>
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="fixed bottom-4 right-4 z-50 p-2 rounded-full bg-primary shadow-lg hover:scale-105 transition-transform"
                >
                    <img
                        src="/logo-light.png"
                        alt="Logo"
                        className="w-8 h-8 block dark:hidden"
                    />
                    <img
                        src="/logo-light.png"
                        alt="Logo"
                        className="w-8 h-8 hidden dark:block"
                    />
                </button>
            )}

            {isOpen && (
                <Card className="absolute bottom-4 right-4 z-50 grid min-h-md max-w-sm bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark">
                    <h1>{actual_conversation?.id}</h1>
                    <div className="flex flex-col">
                        <div className="flex justify-end">
                            <Button
                                className="w-2xs rounded-xl justify-end"
                                onClick={createConversation}
                            >
                                Crear conversacion
                            </Button>
                            {conversations?.map((conversation, index) => (
                                <Button
                                    key={conversation.id}
                                    className="w-2xs rounded-xl justify-end"
                                    onClick={() =>
                                        getConversationMessages(conversation.id, index)
                                    }
                                >
                                    Conversacion {conversation.title + " " + index}
                                </Button>
                            ))}
                            <Button
                                className="bg-transparent w-2xs rounded-xl justify-end"
                                onClick={() => setIsOpen(false)}
                            >
                                -
                            </Button>
                        </div>

                        <div className="max-h-[400px] overflow-y-auto flex flex-col gap-2 p-4">
                            <MessagesHistory messages={messages} />
                            <div ref={bottomRef} />
                        </div>

                        {/* Input de mensaje */}
                        <div className="max-w-2xl w-full sticky bottom-0 mx-auto py-2 flex flex-col gap-1.5 px-4 bg-background-light dark:bg-background-dark">
                            <div className="relative">
                                <Textarea
                                    placeholder="Escribí tu mensaje"
                                    name="message"
                                    onChange={(e) => setMessage(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" && !e.shiftKey) {
                                            e.preventDefault();
                                            sendMessage(message);
                                        }
                                    }}
                                    value={message}
                                    rows={1}
                                    className="min-h-[48px] rounded-2xl resize-none p-4 pr-12 border border-neutral-400 shadow-sm
              bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark
              placeholder:text-text-light/70 dark:placeholder:text-text-dark/70"
                                />
                                <button
                                    onClick={() => sendMessage(message)}
                                    className="absolute top-1/2 right-4 -translate-y-1/2 p-1 text-text-light dark:text-text-dark hover:text-primary-dark dark:hover:text-primary-light"
                                >
                                    <Send className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </Card>
            )}
        </>
    );
});

export default ChatPage;
