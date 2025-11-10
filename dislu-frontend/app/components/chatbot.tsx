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

        <div >
            {messages?.map((message, index) => {
                if (message.conversation_actor == "user") {
                    return (
                        <>
                            <div className="font-bold justify-end text-right">Vos</div>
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
                                <Card className="max-w-[80%] p-4 border border-input rounded-3xl shadow-sm">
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
        if (!user_message.trim()) return;

        let conversation = actual_conversation;

        // 1️⃣ Crear conversación si no existe
        if (!conversation) {
            try {
                const createRes = await fetch(`/chat/conversations/${roadmapId}`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ roadmap_id: roadmapId }),
                });

                if (!createRes.ok) {
                    console.error("Error al crear conversación:", createRes.statusText);
                    return;
                }

                const newConv = await createRes.json();

                // Si el backend devuelve el objeto de conversación directamente
                const created = newConv?.conversation ?? newConv;

                if (!created?.id) {
                    console.error("No se recibió el ID de la conversación recién creada.");
                    return;
                }

                // Actualizamos lista de conversaciones
                const listRes = await fetch(`/chat/conversations/${roadmapId}`);
                const listData = await listRes.json();
                const updated = listData?.conversations?.user_conversations ?? [];

                setConversations(updated);
                setActualConv(created);
                setMessages([]);

                // Esperar a que el estado se actualice antes de continuar
                conversation = created;
            } catch (err) {
                console.error("Error creando conversación:", err);
                return;
            }
        }

        // 2️⃣ Confirmamos conversación válida
        if (!conversation?.id) {
            console.error("No se encontró una conversación válida para enviar mensaje.");
            return;
        }

        // 3️⃣ Agregar mensaje del usuario localmente
        const cache_message: Message = {
            conversation_actor: "user",
            message: user_message,
        };
        setMessages((prev) => [...prev, cache_message]);
        setMessage("");

        // 4️⃣ Enviar al backend
        try {
            const res = await fetch(`/chat/message`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    conversation_id: conversation.id, // ✅ garantizado
                    message: user_message,
                }),
            });

            const data = await res.json();

            // 5️⃣ Mostrar respuesta del tutor
            const tutor_response: Message = {
                conversation_actor: "model",
                message: data.response_message,
            };
            setMessages((prev) => [...prev, tutor_response]);
        } catch (err) {
            console.error("Error enviando mensaje:", err);
        }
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
                    className="absolute bottom-4 right-4 z-50 flex flex-col min-h-md w-[500px]
  border border-input bg-background-light dark:bg-background-dark
  text-text-light dark:text-text-dark rounded-xl shadow-sm"
                >
                    {/*<h1> {actual_conversation?.id} </h1>*/}

                    {/* <Button className=" w-2xs rounded justify-end"
                                onClick={createConversation}>
                                Crear conversacion

                            </Button> */}

                    <div className="flex flex-col">
                        <div className="flex justify-between items-center mt-2 mx-2 mb-4">

                            {/* 🔹 Dropdown a la izquierda */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className="w-[230px] justify-between rounded-md truncate"
                                    >
                                        {(() => {
                                            const title = actual_conversation?.title?.trim();
                                            if (!title) return "Nueva conversación";
                                            return title.length > 20 ? `${title.slice(0, 20)}...` : title;
                                        })()}
                                        <ChevronDown className="w-5 h-5 ml-2 shrink-0 opacity-60" />
                                    </Button>
                                </DropdownMenuTrigger>

                                <DropdownMenuContent   className="w-[230px] ml-3 z-[9999] border border-input rounded-md shadow-sm
             bg-white dark:bg-neutral-900"
                                                       sideOffset={6}>
                                    {/* Conversaciones existentes */}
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

                                    <DropdownMenuSeparator />

                                    {/* Nueva conversación (siempre al principio) */}
                                    <DropdownMenuItem
                                        onClick={async () => {
                                            try {
                                                // 1) crear en backend (usa el mismo endpoint que usabas antes)
                                                const createRes = await fetch(`/chat/conversations/${roadmapId}`, {
                                                    method: "POST",
                                                    headers: { "Content-Type": "application/json" },
                                                    body: JSON.stringify({ roadmap_id: roadmapId }),
                                                });

                                                // si tu backend devuelve { id: ... } u otra cosa, la mejor forma es refetchear la lista
                                                // 2) refetch de la lista de conversaciones
                                                const listRes = await fetch(`/chat/conversations/${roadmapId}`);
                                                const listData = await listRes.json();

                                                const updated = listData?.conversations?.user_conversations ?? [];

                                                // 3) actualizar estado: ponemos la nueva conversación al principio
                                                // asumimos que el backend retorna la lista con la nueva conversación incluida,
                                                // y que la queremos como primera entrada
                                                setConversations(updated);

                                                // 4) seleccionar la primer conversación de la lista (la recién creada)
                                                if (updated.length > 0) {
                                                    const first = updated[0];
                                                    setActualConv(first);
                                                } else {
                                                    setActualConv(null);
                                                }

                                                // 5) limpiar mensajes para mostrar EmptyConversation
                                                setMessages([]);
                                            } catch (err) {
                                                console.error("Error creando conversación:", err);
                                            }
                                        }}
                                    >
                                        ➕ Nueva conversación
                                    </DropdownMenuItem>
                                </DropdownMenuContent>

                            </DropdownMenu>

                            {/* 🔹 Botón de colapsar a la derecha */}
                            <Button
                                variant="outline"
                                className="bg-transparent w-2xs rounded ml-3"
                                onClick={() => setIsOpen(false)}
                            >
                                <ChevronDown className="w-5 h-5" />
                            </Button>
                        </div>


                        <div className="max-h-[400px] overflow-y-auto flex flex-col gap-2 p-4">
                            {messages.length === 0 ? (
                                <EmptyConversation onSetMessage={(text) => setMessage(text)} />
                            ) : (
                                <MessagesHistory messages={messages} />
                            )}
                            <div ref={bottomRef} />
                        </div>


                        {/* Input de mensaje */}
                        <div className="max-w-2xl w-full sticky bottom-0 mx-auto py-2 flex flex-col gap-1.5 px-4 bg-background-light dark:bg-background-dark rounded-xl">
                            <div className="relative rounded-xl ">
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
