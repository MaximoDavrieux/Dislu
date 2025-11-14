import { useLoaderData } from "@remix-run/react"
import {
    Avatar, AvatarFallback
} from "app/components/ui/avatar"
import { Textarea } from "app/components/ui/textarea"
import {
    Send, Bot, ChevronDown
} from "lucide-react"
import { LoaderFunctionArgs } from "@remix-run/node"
import { Handle } from "~/routes/home.courses.$courseId";
import React, { useRef, useEffect, useState, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import {
    DropdownMenu,
    DropdownMenuContent, DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from "~/components/ui/dropdown-menu";

// ------------------------------------------------------------------
// --- TIPOS Y COMPONENTES REQUERIDOS ---
// ------------------------------------------------------------------

type Message = {
    conversation_actor: string,
    message: string
}

type Conversation = {
    id: string,
    user_id: string,
    roadmap_id: string,
    title: string
}

interface EmptyConversationProps {
    onSetMessage: (message: string) => void;
}

const Button = (props: React.ComponentPropsWithoutRef<'button'>) => (
    <button {...props} className={"px-3 py-1 rounded-full border text-sm hover:bg-neutral-100 dark:hover:bg-neutral-700 transition"}/>
);


function EmptyConversation({ onSetMessage }: EmptyConversationProps) {
    const variant = useMemo(() => Math.floor(Math.random() * 5) + 1, []);
    const BotIcon = () => (
        <div className="rounded-full bg-blue-500/10 dark:bg-blue-800/20 p-3 mb-4 shadow-sm">
            <Bot className="h-7 w-7 text-blue-600 dark:text-blue-400" />
        </div>
    );

    return (
        <div className="flex flex-col items-center justify-center h-[300px] text-center text-neutral-500 dark:text-neutral-400 space-y-3">
            <BotIcon />
            {variant === 1 && (<><p className="text-sm">Aún no hay mensajes en esta conversación.</p><p className="text-sm">Comenzá escribiendo tu primera pregunta 👇</p></>)}
            {variant === 5 && (
                <>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">¿No sabés por dónde empezar?</p>
                    <div className="flex flex-wrap justify-center gap-2">
                        {["Explicame este tema", "Dame un resumen rápido", "Mostrame ejemplos prácticos"].map(
                            (text) => (
                                <Button
                                    key={text}
                                    onClick={() => onSetMessage(text)}
                                >
                                    {text}
                                </Button>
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
                const isUser = message.conversation_actor === "user";
                const bgColor = isUser ? 'bg-blue-500 dark:bg-blue-600' : 'bg-neutral-200 dark:bg-neutral-700';
                const textColor = isUser ? 'text-white' : 'text-text-light dark:text-text-dark';

                return (
                    <div
                        key={index}
                        className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                        <div className={`flex items-start gap-3 max-w-3xl w-full ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                            <div className="flex-shrink-0 mt-1">
                                <Avatar className="w-8 h-8 border">
                                    {isUser ? (
                                        <AvatarFallback className="text-sm bg-blue-500 text-white">TÚ</AvatarFallback>
                                    ) : (
                                        <AvatarFallback className="bg-neutral-300 dark:bg-neutral-800 text-text-light dark:text-text-dark">
                                            <Bot className="w-5 h-5" />
                                        </AvatarFallback>
                                    )}
                                </Avatar>
                            </div>

                            <div className={`p-3 rounded-xl max-w-full shadow-sm ${bgColor} ${textColor} text-left`}>
                                <div className="prose text-inherit dark:text-inherit">
                                    <ReactMarkdown>
                                        {message.message}
                                    </ReactMarkdown>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    )
}

function TypingIndicator() {
    return (
        <div className="flex w-full justify-start mt-4">
            <div className="flex items-start gap-3 max-w-lg">
                {/* Avatar del Bot */}
                <div className="flex-shrink-0 mt-1">
                    <Avatar className="w-8 h-8 border">
                        <AvatarFallback className="bg-neutral-300 dark:bg-neutral-800 text-text-light dark:text-text-dark">
                            <Bot className="w-5 h-5" />
                        </AvatarFallback>
                    </Avatar>
                </div>

                {/* Burbuja de los 3 Puntos */}
                <div className="p-3 rounded-xl shadow-sm bg-neutral-200 dark:bg-neutral-700 text-text-light dark:text-text-dark text-left">
                    <div className="flex space-x-1 items-end h-6">
                        <div className="w-2 h-2 rounded-full bg-gray-500 dark:bg-gray-400 animate-[bounce_1s_infinite_100ms]"></div>
                        <div className="w-2 h-2 rounded-full bg-gray-500 dark:bg-gray-400 animate-[bounce_1s_infinite_200ms]"></div>
                        <div className="w-2 h-2 rounded-full bg-gray-500 dark:bg-gray-400 animate-[bounce_1s_infinite_300ms]"></div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export async function loader({ params }: LoaderFunctionArgs) {
    const roadmapId = params.roadmapId;
    return { roadmapId };
}

export const handle: Handle = {
    breadcrumb: 'Tutor IA',
};


export default function FullscreenChatPage() {
    const { roadmapId } = useLoaderData<{ roadmapId: string }>();

    const [messages, setMessages] = useState<Message[]>([]);
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [actual_conversation, setActualConv] = useState<Conversation | null>(null);
    const [message, setMessage] = useState("");
    const [isCreatingConversation, setIsCreatingConversation] = useState(false);

    // NUEVO ESTADO: Controla el indicador de escritura
    const [isAwaitingResponse, setIsAwaitingResponse] = useState(false);

    const bottomRef = useRef<HTMLDivElement | null>(null);


    useEffect(() => {
        async function fetchConversations() {
            const res = await fetch(`/chat/conversations/${roadmapId}`);
            const data = await res.json();
            setConversations(data.conversations.user_conversations);
        }
        fetchConversations();
    }, [roadmapId]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isAwaitingResponse]); // Añadir isAwaitingResponse para hacer scroll al mostrar el indicador


    async function getConversationMessages(conversation_id: string, index: number) {
        // Desactivar el indicador al cargar una conversación nueva
        setIsAwaitingResponse(false);

        const res = await fetch(`/chat/conversation/messages/${conversation_id}`);
        const data = await res.json();

        setActualConv(conversations[index]);
        if (data.messages.messages) {
            const msgs: Message[] = data.messages.messages;
            if (msgs.length > 0) setMessages(msgs);
            else setMessages([]);
            return;
        }
        setMessages([]);
    }


    async function sendMessage(user_message: string) {
        if (!user_message.trim() || isCreatingConversation || isAwaitingResponse) return; // Bloquear si ya espera respuesta

        let conversation = actual_conversation;

        // 1. Crear conversación si no existe
        if (!conversation) {
            setIsCreatingConversation(true);
            try {
                // ... Lógica de creación de conversación
                const createRes = await fetch(`/chat/conversations/${roadmapId}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ roadmap_id: roadmapId }), });
                if (!createRes.ok) { console.error("Error al crear conversación:", createRes.statusText); setIsCreatingConversation(false); return; }
                const newConv = await createRes.json();
                const created = newConv?.conversation ?? newConv;
                if (!created?.id) { console.error("No se recibió el ID de la conversación recién creada."); setIsCreatingConversation(false); return; }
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

        // 2. Agregar mensaje del usuario a la vista (caché)
        const cache_message: Message = { conversation_actor: "user", message: user_message, };
        setMessages(prev => [...prev, cache_message]);
        setMessage("");

        // 3. MOSTRAR INDICADOR DE ESCRITURA
        setIsAwaitingResponse(true);

        // 4. Enviar mensaje a la API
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

            // 5. Agregar respuesta del tutor a la vista
            const tutor_response: Message = {
                conversation_actor: "model",
                message: data.response_message,
            };
            setMessages(prev => [...prev, tutor_response]);

        } catch (err) {
            console.error("Error enviando mensaje:", err);
        } finally {
            // 6. OCULTAR INDICADOR DE ESCRITURA
            setIsAwaitingResponse(false);
        }
    }


    return (
        // 1. CORRECCIÓN DE LAYOUT: h-screen para asegurar altura del viewport
        <div className="h-[var(--content-height)] w-full bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark flex flex-col">
            <div className={"w-auto self-end mr-6 mb-2"}>
            <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            className="flex items-center gap-2 px-3 py-1 bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 rounded-full text-sm font-medium transition-colors"
                        >
                            {(() => {
                                const title = actual_conversation?.title?.trim() || "Nueva conversación";
                                return title.length > 20 ? `${title.slice(0, 20)}...` : title;
                            })()}
                            <ChevronDown className="w-4 h-4 ml-1 shrink-0 opacity-60" />
                        </button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        className="w-[250px] z-[9999] border border-input rounded shadow-lg
                                   bg-background-light dark:bg-neutral-900"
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

                        <DropdownMenuGroup>
                            {conversations.map((conversation, index) => (
                                <DropdownMenuItem
                                    key={conversation.id}
                                    onClick={() => {
                                        setActualConv(conversation);
                                        getConversationMessages(conversation.id, index);
                                    }}
                                    className="truncate"
                                >
                                    {conversation.title || `Conversación #${conversations.length - index}`}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuGroup>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
            {/* Historial de Mensajes (CRECE: flex-1, SCROLLABLE: overflow-y-auto) */}
            <main className="flex-1 overflow-y-auto p-4 md:p-6">
                <div className="max-w-3xl mx-auto pb-10">
                    {messages.length === 0 ? (
                        <EmptyConversation onSetMessage={(text) => setMessage(text)} />
                    ) : (
                        <MessagesHistory messages={messages} />
                    )}

                    {/* 2. MOSTRAR INDICADOR DE ESCRITURA */}
                    {isAwaitingResponse && <TypingIndicator />}

                    <div ref={bottomRef} /> {/* Referencia para el scroll */}
                </div>
            </main>

            {/* Input de Mensaje (Fijo Abajo: flex-shrink-0) */}
            <div className="flex-shrink-0 w-full flex justify-center pb-3 pt-4 border-t border-neutral-200 dark:border-neutral-800 bg-background-light dark:bg-background-dark">
                <div className="max-w-3xl w-full mx-auto px-4 md:px-6">

                    <div className="relative">
                        <Textarea
                            placeholder={isCreatingConversation ? "Creando nueva conversación..." : "Escribe tu mensaje..."}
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
                            disabled={isCreatingConversation || isAwaitingResponse}
                            className="min-h-[64px] rounded-2xl resize-none p-4 pr-16 border-0 shadow-xl w-full
                                bg-neutral-100 dark:bg-neutral-700
                                placeholder:text-neutral-500 dark:placeholder:text-neutral-400
                                focus:ring-2 focus:ring-blue-500 transition-shadow disabled:opacity-50"
                        />
                        <button
                            onClick={() => sendMessage(message)}
                            disabled={!message.trim() || isCreatingConversation || isAwaitingResponse}
                            className="absolute bottom-4 right-4 p-2 rounded-full
                                bg-blue-500 hover:bg-blue-600 text-white transition-colors disabled:bg-neutral-400 dark:disabled:bg-neutral-600"
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </div>

                    <p className="text-xs text-center text-neutral-500 dark:text-neutral-400 mt-2">
                        El chatbot puede cometer errores. Considera verificar la información importante.
                    </p>

                </div>
            </div>

        </div>
    )
}