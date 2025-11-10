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
    import {useEffect, useMemo, useRef, useState} from "react"
    import { Button } from "./ui/button"
    import ReactMarkdown from "react-markdown"
    
    type Message = {
        conversation_actor: string,
        message: string
    }
    
    interface EmptyConversationProps {
        onSetMessage: (message: string) => void; // cambia el contenido del textarea
    }
    
    export function EmptyConversation({ onSetMessage }: EmptyConversationProps) {
        // Selecciona una variante aleatoria (1 a 5) solo una vez
        const variant = useMemo(() => Math.floor(Math.random() * 5) + 1, []);
    
        // Ícono común a todas las variantes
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
        console.log("Mensajes " + messages.length);
        return (
            <div>
                {messages?.map((message, index) => {
                    if (message.conversation_actor == "user") {
                        return (
                            <>
                                <div className="font-bold justify-end text-right">Vos</div>
                                <Card className="ml-auto max-w-[80%] p-4 border border-input rounded-2xl shadow-sm">
                                    <div key={index} className="flex items-start gap-4 mt-4 justify-end text-right">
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
                    } else if (message.conversation_actor == "model") {
                        return (
                            <>
                                <div className="font-bold">Dislu</div>
                                <Card className="max-w-[80%] p-4 border border-input rounded-3xl shadow-sm">
                                    <div key={index} className="flex items-start gap-4">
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
                })}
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
        const [messages, setMessages] = useState<Message[]>([]);
        const [conversations, setConversations] = useState<Conversation[]>([]);
        const [actual_conversation, setActualConv] = useState<Conversation | null>(null);
        const [message, setMessage] = useState("");
        const [isCreatingConversation, setIsCreatingConversation] = useState(false);
    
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
            console.log(conversation_id, index);
            const res = await fetch(`/chat/conversation/messages/${conversation_id}`);
            const data = await res.json();
    
            setActualConv(conversations[index]);
            if (data.messages.messages) {
                const msgs: Message[] = data.messages.messages;
                console.log("Se recibio estos mensajes" + msgs);
                if (msgs.length > 0) setMessages(msgs);
                else setMessages([]);
                return;
            }
            setMessages([]);
        }
    
        async function sendMessage(user_message: string) {
            if (!user_message.trim()) return;
    
            let conversation = actual_conversation;
    
            // Si no hay conversación activa → crearla al enviar el primer mensaje
            if (!conversation) {
                setIsCreatingConversation(true);
                try {
                    const createRes = await fetch(`/chat/conversations/${roadmapId}`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ roadmap_id: roadmapId }),
                    });
                    if (!createRes.ok) {
                        console.error("Error al crear conversación:", createRes.statusText);
                        setIsCreatingConversation(false);
                        return;
                    }
    
                    const newConv = await createRes.json();
                    const created = newConv?.conversation ?? newConv;
                    if (!created?.id) {
                        console.error("No se recibió el ID de la conversación recién creada.");
                        setIsCreatingConversation(false);
                        return;
                    }
    
                    setConversations(prev => [created, ...prev]);
                    setActualConv(created);
                    setMessages([]);
                    conversation = created;
                } catch (err) {
                    console.error("Error creando conversación:", err);
                    setIsCreatingConversation(false);
                    return;
                }
                setIsCreatingConversation(false);
            }
    
            if (!conversation?.id) {
                console.error("No se encontró una conversación válida para enviar mensaje.");
                return;
            }
    
            const cache_message: Message = {
                conversation_actor: "user",
                message: user_message,
            };
            setMessages(prev => [...prev, cache_message]);
            setMessage("");
    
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
            } catch (err) {
                console.error("Error enviando mensaje:", err);
            }
        }
    
        const [isOpen, setIsOpen] = useState(false);
        const bottomRef = useRef<HTMLDivElement | null>(null);
    
        useEffect(() => {
            bottomRef.current?.scrollIntoView({ behavior: "smooth" });
        }, [messages, isOpen]);
    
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
                        transform: isOpen
                            ? "scale(1) translate(0,0)"
                            : "scale(0.8) translate(20px,20px)", // empieza pequeño y desplazado
                        opacity: isOpen ? 1 : 0,
                    }}
                >
                    <Card className="flex flex-col min-h-md w-[500px]
                      border border-input bg-background-light dark:bg-background-dark
                      text-text-light dark:text-text-dark rounded-xl shadow-sm">
    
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
    
                                    <DropdownMenuContent
                                        className="w-[230px] ml-3 z-[9999] border border-input rounded shadow-sm
                                            bg-white dark:bg-neutral-900"
                                        sideOffset={6}>
    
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
    
                            <div className="max-h-[400px] overflow-y-auto flex flex-col gap-2 p-4">
                                {messages.length === 0 ? (
                                    <EmptyConversation onSetMessage={(text) => setMessage(text)} />
                                ) : (
                                    <MessagesHistory messages={messages} />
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
                                        className="min-h-[48px] resize-none p-4 pr-12 rounded-xl border-input shadow-sm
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
                </div>
            </>
        )
    }
