// Código completo actualizado con estilo C1 (burbujas tipo ChatGPT)
// + indicador de typing animado con framer-motion

import { Link, useLoaderData } from "@remix-run/react"
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
} from "app/components/ui/dropdown-menu"
import { Textarea } from "app/components/ui/textarea"
import {
    Bot,
    ChevronDown,
    Send,
} from "lucide-react"
import { Card } from "~/components/ui/card"
import { useEffect, useMemo, useRef, useState } from "react"
import { Button } from "./ui/button"
import ReactMarkdown from "react-markdown"
import { motion } from "framer-motion"

type Message = {
    conversation_actor: string,
    message: string
}

interface EmptyConversationProps {
    onSetMessage: (message: string) => void;
}

export function EmptyConversation({ onSetMessage }: EmptyConversationProps) {
    const variant = useMemo(() => Math.floor(Math.random() * 5) + 1, []);

    const BotIcon = () => (
        <div className="rounded-full bg-primary/10 p-3 mb-4 shadow-sm">
            <Bot className="h-7 w-7 text-primary" />
        </div>
    );

    return (
        <div className="flex flex-col items-center justify-center h-[300px] text-center text-muted-foreground space-y-3">
            <BotIcon />
            {variant === 1 && (
                <>
                    <p className="text-sm">Aún no hay mensajes en esta conversación.</p>
                    <p className="text-sm">Comenzá escribiendo tu primera pregunta 👇</p>
                </>
            )}

            {variant === 2 && (
                <>
                    <p className="font-medium text-base">Todavía no comenzaste esta conversación</p>
                    <p className="text-sm">Escribí un mensaje para iniciar el diálogo con tu tutor.</p>
                </>
            )}

            {variant === 3 && (
                <>
                    <div className="border rounded-lg p-4 bg-muted w-80 shadow-sm">
                        <p className="text-left text-sm italic text-muted-foreground">
                            💡 Ejemplo: “¿Podés explicarme cómo aplicar este concepto en mi proyecto?”
                        </p>
                    </div>
                    <p className="text-sm">Escribí tu primera pregunta abajo para comenzar.</p>
                </>
            )}

            {variant === 4 && (
                <>
                    <p className="font-medium text-base">Hola 👋 Soy tu tutor virtual</p>
                    <p className="text-sm text-muted-foreground max-w-sm">
                        Estoy acá para ayudarte con este tema. Escribí tu primera pregunta cuando quieras.
                    </p>
                </>
            )}

            {variant === 5 && (
                <>
                    <p className="text-sm text-muted-foreground">¿No sabés por dónde empezar?</p>
                    <div className="flex flex-wrap justify-center gap-2">
                        {["Explicame este tema", "Dame un resumen rápido", "Mostrame ejemplos prácticos"].map(
                            (text) => (
                                <button
                                    key={text}
                                    onClick={() => onSetMessage(text)}
                                    className="px-3 py-1 rounded-full border text-sm hover:bg-muted transition"
                                >
                                    {text}
                                </button>
                            )
                        )}
                    </div>
                </>
            )}
        </div>
    );
}

function MessagesHistory({ messages }: { messages: Message[] }) {
    return (
        <div className="flex flex-col gap-4">
            {messages?.map((message, index) => {
                if (message.conversation_actor === "user") {
                    return (
                        <div key={index} className="flex flex-col items-end text-right">
                            <div className="bg-primary text-primary-foreground p-3 rounded-xl max-w-[75%] shadow-sm">
                                <ReactMarkdown>{message.message}</ReactMarkdown>
                            </div>
                        </div>
                    );
                }

                if (message.conversation_actor === "model") {
                    return (
                        <div key={index} className="flex flex-col items-start">
                            <div className="bg-muted p-3 rounded-xl max-w-[75%] shadow-sm border border-border">
                                <ReactMarkdown>{message.message}</ReactMarkdown>
                            </div>
                        </div>
                    );
                }

                return null;
            })}
        </div>
    );
}

type Conversation = {
    id: string,
    user_id: string,
    roadmap_id: string,
    title: string
}

export default function ChatPage(
    { roadmapId }: { roadmapId: string }) {

    const [messages, setMessages] = useState<Message[]>([]);
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [actual_conversation, setActualConv] = useState<Conversation | null>(null);
    const [message, setMessage] = useState("");
    const [isCreatingConversation, setIsCreatingConversation] = useState(false);
    const [isTyping, setIsTyping] = useState(false);

    useEffect(() => {
        async function fetchConversations() {
            const res = await fetch(`/chat/conversations/${roadmapId}`);
            const data = await res.json();
            setConversations(data.conversations.user_conversations);
        }
        fetchConversations();
    }, [roadmapId]);

    async function getConversationMessages(conversation_id: string, index: number) {
        const res = await fetch(`/chat/conversation/messages/${conversation_id}`);
        const data = await res.json();

        setActualConv(conversations[index]);
        if (data.messages.messages) {
            const msgs: Message[] = data.messages.messages;
            setMessages(msgs.length > 0 ? msgs : []);
            return;
        }
        setMessages([]);
    }

    async function sendMessage(user_message: string) {
        if (!user_message.trim()) return;

        let conversation = actual_conversation;

        if (!conversation) {
            setIsCreatingConversation(true);
            try {
                const createRes = await fetch(`/chat/conversations/${roadmapId}`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ roadmap_id: roadmapId }),
                });

                const newConv = await createRes.json();
                const created = newConv?.conversation ?? newConv;

                setConversations(prev => [created, ...prev]);
                setActualConv(created);
                setMessages([]);
                conversation = created;
            } finally {
                setIsCreatingConversation(false);
            }
        }

        if (!conversation?.id) return;

        const cache_message: Message = {
            conversation_actor: "user",
            message: user_message,
        };
        setMessages(prev => [...prev, cache_message]);
        setMessage("");
        setIsTyping(true);

        try {
            const res = await fetch(`/chat/message`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    conversation_id: conversation.id,
                    message: user_message,
                }),
            });
            const data = await res.json();

            const tutor_response: Message = {
                conversation_actor: "model",
                message: data.response_message,
            };

            setMessages(prev => [...prev, tutor_response]);
        } finally {
            setIsTyping(false);
        }
    }

    const [isOpen, setIsOpen] = useState(false);
    const bottomRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isOpen, isTyping]);

    return (
        <>
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="fixed bottom-4 right-4 z-50 p-2 rounded-full bg-primary shadow-lg hover:scale-105 transition-transform"
                >
                    <img src="/logo-light.png" alt="Logo" className="w-8 h-8 block dark:hidden" />
                    <img src="/logo-dark.png" alt="Logo" className="w-8 h-8 hidden dark:block" />
                </button>
            )}

            <div
                className="absolute bottom-4 right-4 z-50 origin-bottom-right transition-all duration-200 ease-out"
                style={{
                    pointerEvents: isOpen ? "auto" : "none",
                    transform: isOpen ? "scale(1) translate(0,0)" : "scale(0.8) translate(20px,20px)",
                    opacity: isOpen ? 1 : 0,
                }}
            >
                <Card className="flex flex-col min-h-md w-[500px] border border-input bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark rounded-xl shadow-sm">

                    <div className="flex flex-col">
                        <div className="flex justify-between items-center mt-2 mx-2 mb-4">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className="w-[230px] justify-between rounded truncate"
                                    >
                                        {(() => {
                                            const title = actual_conversation?.title?.trim() || "Nueva conversación";
                                            return title.length > 20 ? `${title.slice(0, 20)}...` : title;
                                        })()}
                                        <ChevronDown className="w-5 h-5 ml-2 shrink-0 opacity-60" />
                                    </Button>
                                </DropdownMenuTrigger>

                                {/** 🔧 FIX: Clase corregida (se removió z-[9999]:border) */}
                                <DropdownMenuContent
                                    className="w-[230px] ml-3 z-[9999] border border-input rounded shadow-sm bg-white dark:bg-neutral-900"
                                    sideOffset={6}
                                >
                                    <DropdownMenuItem
                                        onClick={() => {
                                            setActualConv(null);
                                            setMessages([]);
                                        }}
                                    >
                                        ➕ Nueva conversación
                                    </DropdownMenuItem>

                                    <DropdownMenuSeparator />

                                    {conversations.map((conversation, index) => (
                                        <DropdownMenuItem
                                            key={conversation.id}
                                            onClick={() => {
                                                setActualConv(conversation);
                                                getConversationMessages(conversation.id, index);
                                            }}
                                        >
                                            {conversation.title || "Nueva conversación"}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>

                            <button
                                onClick={() => setIsOpen(false)}
                                className="ml-3 p-1 hover:opacity-70 transition-opacity"
                            >
                                <ChevronDown className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="max-h-[400px] overflow-y-auto flex flex-col gap-4 p-4">
                            {messages.length === 0 ? (
                                <EmptyConversation onSetMessage={(text) => setMessage(text)} />
                            ) : (
                                <MessagesHistory messages={messages} />
                            )}

                            {isTyping && (
                                <motion.div
                                    className="flex items-center w-fit gap-2 bg-muted border border-input rounded-xl p-3 max-w-[30%]"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                >
                                    <motion.span
                                        className="h-2 w-2 bg-foreground rounded-full"
                                        animate={{ y: [0, -4, 0] }}
                                        transition={{ repeat: Infinity, duration: 0.6, ease: "easeInOut" }}
                                    />
                                    <motion.span
                                        className="h-2 w-2 bg-foreground rounded-full"
                                        animate={{ y: [0, -4, 0] }}
                                        transition={{ repeat: Infinity, duration: 0.6, ease: "easeInOut", delay: 0.2 }}
                                    />
                                    <motion.span
                                        className="h-2 w-2 bg-foreground rounded-full"
                                        animate={{ y: [0, -4, 0] }}
                                        transition={{ repeat: Infinity, duration: 0.6, ease: "easeInOut", delay: 0.4 }}
                                    />
                                </motion.div>
                            )}

                            <div ref={bottomRef} />
                        </div>

                        <div className="max-w-2xl w-full sticky bottom-0 mx-auto py-2 flex flex-col gap-1.5 px-4 bg-background-light dark:bg-background-dark rounded-xl">
                            <div className="relative rounded-xl ">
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
                                    className="min-h-[48px] resize-none p-4 pr-12 rounded-xl border-input shadow-sm bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark placeholder:text-text-light/70 dark:placeholder:text-text-dark/70"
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
            </div>
        </>
    );
}
