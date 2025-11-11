import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { Form, useActionData, useLoaderData, useNavigation } from "@remix-run/react";
import { checkInstitutionAdmin } from "~/utils/institution.server";
import { protectedFetch } from "~/utils/commons.server";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Clock, XCircle, Loader2 } from "lucide-react";

type SyncStatus = "not_started" | "in_progress" | "synchronized" | "error";

export async function loader({ request }: LoaderFunctionArgs) {
    const res = await checkInstitutionAdmin(request);
    const institution_data = await res.json();
    if (!res.ok) throw { institution_data, status: res.status };
    return { 
        institution_id: institution_data.id,
        has_external_reference: !!institution_data.external_reference 
    };
}

export async function action({ request }: ActionFunctionArgs) {
    try {
        const formData = await request.formData();
        const institution_id = formData.get("institution_id");
        
        const res = await protectedFetch(
            request,
            "api/institution/sync",
            "POST",
            JSON.stringify({ id: institution_id })
        );
        
        if (!res.ok) {
            return { error: "Error al sincronizar con AdaptarIA" };
        }
        
        const data = await res.json();
        return data;
    } catch (error) {
        console.error("Error en sync:", error);
        return { error: "Error al sincronizar con AdaptarIA" };
    }
}

export default function Integrations() {
    const { institution_id, has_external_reference } = useLoaderData<typeof loader>();
    const actionData = useActionData<typeof action>();
    const navigation = useNavigation();
    
    const [status, setStatus] = useState<SyncStatus>(
        has_external_reference ? "synchronized" : "not_started"
    );
    const isSubmitting = navigation.state === "submitting";

    useEffect(() => {
        if (actionData && navigation.state === "idle") {
            if (actionData.error) {
                setStatus("error");
            } else {
                setStatus("in_progress");
                
                const timer = setTimeout(() => {
                    setStatus("synchronized");
                }, 60000); // 1 minuto
                
                return () => clearTimeout(timer);
            }
        }
    }, [actionData, navigation.state]);

    const getStatusConfig = () => {
        switch (status) {
            case "in_progress":
                return {
                    text: "En proceso",
                    color: "text-yellow-600 dark:text-yellow-400",
                    bgColor: "bg-yellow-500/10",
                    icon: <Clock className="h-5 w-5" />,
                    description: "La sincronización con AdaptarIA está en proceso"
                };
            case "synchronized":
                return {
                    text: "Sincronizado",
                    color: "text-green-600 dark:text-green-400",
                    bgColor: "bg-green-500/10",
                    icon: <CheckCircle2 className="h-5 w-5" />,
                    description: "La sincronización con AdaptarIA está activa"
                };
            case "error":
                return {
                    text: "Error",
                    color: "text-red-600 dark:text-red-400",
                    bgColor: "bg-red-500/10",
                    icon: <XCircle className="h-5 w-5" />,
                    description: "Ocurrió un error durante la sincronización"
                };
            default:
                return {
                    text: "Migración no realizada",
                    color: "text-red-600 dark:text-red-400",
                    bgColor: "bg-red-500/10",
                    icon: <XCircle className="h-5 w-5" />,
                    description: "La sincronización con AdaptarIA no se encuentra activa"
                };
        }
    };

    const statusConfig = getStatusConfig();

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
                            <span className="text-purple-600 dark:text-purple-400 font-bold">A</span>
                        </div>
                        AdaptarIA
                    </CardTitle>
                    <CardDescription>
                        Integración con el sistema de inteligencia artificial adaptativa
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={status}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3 }}
                            className={`flex items-center gap-3 p-4 rounded-lg border ${statusConfig.bgColor}`}
                        >
                            <div className={statusConfig.color}>
                                {statusConfig.icon}
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2">
                                    <span className="font-semibold text-[hsl(var(--foreground))]">
                                        Estado:
                                    </span>
                                    <span className={`font-bold ${statusConfig.color}`}>
                                        {statusConfig.text}
                                    </span>
                                </div>
                                <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
                                    {statusConfig.description}
                                </p>
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    <Form method="post" className="mt-8">
                        <input type="hidden" name="institution_id" value={institution_id} />
                        <Button
                            type="submit"
                            disabled={isSubmitting || status === "in_progress" || status === "synchronized"}
                            className="w-full bg-purple-500 hover:bg-purple-600 text-white text-lg py-6 rounded-lg"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="h-5 w-5 animate-spin mr-2" />
                                    Iniciando...
                                </>
                            ) : status === "synchronized" ? (
                                "Migración Completada"
                            ) : status === "in_progress" ? (
                                "Migración en Proceso"
                            ) : (
                                "Iniciar Migración"
                            )}
                        </Button>
                    </Form>
                </CardContent>
            </Card>
        </div>
    );
}
