import { SubjectData, CourseData, ExamData } from "~/routes/home.courses.$courseId";
import {
    Link,
    useRouteLoaderData,
    useLoaderData,
    Form,
    useActionData,
    useRouteError,
    useNavigation,
} from "@remix-run/react";
import { ActionFunctionArgs, LoaderFunctionArgs, redirect } from "@remix-run/node";
import { fetchUserRoadmapData } from "~/utils/roadmap.server";
import { generateExam } from "~/utils/subject.server";
import { Button } from "~/components/ui/button";
import * as Progress from "@radix-ui/react-progress";
import { Card, CardHeader, CardTitle } from "~/components/ui/card";
import { Spinner } from "~/components/ui/spinner";
import { useEffect, useState, useRef } from "react";
import { Clock, Eye, CheckCircle, AlertTriangle, ArrowRight } from "lucide-react";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "~/components/ui/accordion";
import { Dialog, Portal } from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";
import { Role } from "~/routes/types";

const getProgressColor = (progress: number): string => {
    if (progress > 80) {
        return `hsl(120 100% 36%)`;
    }
    else if (progress > 60) {
        return `hsl(106 99% 39%)`;
    }
    else if (progress > 40) {
        return `hsl(88 100% 39%)`;
    }
    else if (progress > 20) {
        return `hsl(71 98% 40%)`;
    }
    else if (progress > 0) {
        return `hsl(59 99% 40%)`;
    }
    else {
        return `hsl(0 2% 50%)`;
    }
};
// -----------------------------------------------------------------


export default function Roadmap() {
    const data = useRouteLoaderData<{ courseData: CourseData }>(
        "routes/home.courses.$courseId"
    );
    if (!data) return null;

    const { subjectData, roadmapId } = useLoaderData<{ subjectData: SubjectData[]; roadmapId: string }>();
    const { courseData } = data;
    const roadmapData = courseData.roadmaps.find((r) => r.id === roadmapId);
    const dummy_subject: SubjectData[] = subjectData;

    const generateResponse = useActionData<typeof action>();

    const navigation = useNavigation();

    const isGeneratingExam =
        (navigation.state === "submitting" || navigation.state === "loading") &&
        navigation.formData?.has('subject_id');

    const [expandedCards, setExpandedCards] = useState<{ [key: string]: boolean }>({});
    const prevExamsRef = useRef<{ [key: string]: number }>({});
    const [selectedSubject, setSelectedSubject] = useState<SubjectData | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [actionError, setActionError] = useState<string | null>(null);


    // --- Lógica de Manejo de Errores (Ajustada) ---
    useEffect(() => {
        dummy_subject.forEach((s) => {
            if (!(s.subject_id in prevExamsRef.current))
                prevExamsRef.current[s.subject_id] = s.exams.length;
        });
    }, [dummy_subject]);

    useEffect(() => {
        if (generateResponse?.error) {
            setActionError(generateResponse.error);
        }
    }, [generateResponse]);

    useEffect(() => {
        if (actionError) {
            const timer = setTimeout(() => setActionError(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [actionError]);


    const toggleExpand = (id: string) =>
        setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));

    const openModal = (subject: SubjectData) => {
        setSelectedSubject(subject);
        setIsModalOpen(true);
    };
    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedSubject(null);
        setExpandedCards({});
    };



    const getSubjectStatus = (subject: SubjectData) => {
        const progress = subject.progress;
        let style = "text-[hsl(var(--muted-foreground))]";
        let icon;

        if (progress >= 80) {
            style = "text-[hsl(120,100%,36%)]";
            icon = <CheckCircle className="w-5 h-5 text-green-600" />;
        } else if (progress > 60) {
            style = "text-[hsl(106,99%,39%)]";
            icon = <Clock className={`w-5 h-5 ${style}`} />;
        } else if (progress > 40) {
            style = "text-[hsl(88,100%,39%)]";
            icon = <Clock className={`w-5 h-5 ${style}`} />;
        } else if (progress > 20) {
            style = "text-[hsl(71,98%,40%)]";
            icon = <Clock className={`w-5 h-5 ${style}`} />;
        } else if (progress > 0) {
            style = "text-[hsl(59,99%,40%)]";
            icon = <Clock className={`w-5 h-5 ${style}`} />;
        } else {
            style = "text-[hsl(var(--muted-foreground))]";
            icon = <Clock className={`w-5 h-5 ${style}`} />;
        }



        return {
            icon: icon,
            text: progress >= 100 ? "Completado" : progress > 0 ? "Continuar Práctica" : "Comenzar Práctica",
            style: style,
            buttonText: progress >= 100 ? "Repasar" : progress > 0 ? "Continuar Practicando" : "Comenzar a Practicar",
        };
    };



    const isSubjectSubmitting = (subjectId: string) =>
        navigation.state === "submitting" &&
        navigation.formData?.get('subject_id') === subjectId;


    // --- Renderizado Principal ---
    return (
        <div className={`${isGeneratingExam ? "space-x-0 space-y-0" : "space-y-6"}`}>
            {/* Notificación de Error */}
            <AnimatePresence>
                {actionError && (
                    <motion.div
                        className="fixed top-4 left-1/2 -translate-x-1/2 z-[4000] p-4 rounded-lg shadow-2xl bg-red-600 text-white flex items-center gap-3"
                        initial={{ y: -50, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -50, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        style={{ willChange: 'transform, opacity' }}
                    >
                        <AlertTriangle className="w-5 h-5" />
                        <p className="font-semibold text-sm">{actionError}</p>
                    </motion.div>
                )}
            </AnimatePresence>


            {/* Grilla de TARJETAS DE TEMAS */}
            <div className={" px-6 mx-12"}>
                <div className={`flex flex-row justify-between my-8 py-2 border-b-2 `}>
                    <h2 className={"text-3xl font-extrabold text-[hsl(var(--foreground))] inline"}>Contenido</h2>
                    <div className="flex justify-end items-center bg-muted/40 dark:bg-muted/20 shadow-sm h-min">
                        <Button
                            asChild
                            variant={"ghost"}
                            className={`text-base px-5 py-3 hover:shadow-md hover:scale-105 rounded-l bg-muted/40 dark:bg-muted/20 shadow-sm`}
                        >
                            <Link to="./materials" prefetch="intent">
                                Ver materiales
                            </Link>
                        </Button>
                        <Button asChild className="text-base px-5 py-3 rounded-r transition-all hover:shadow-md hover:scale-105">
                            <Link to="./tutoria" prefetch="intent">
                                TutorIA
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {dummy_subject.map((subject, i) => {
                        const status = getSubjectStatus(subject);
                        const progressColor = getProgressColor(subject.progress);
                        const submitting = isSubjectSubmitting(subject.subject_id);

                        return (
                            <Card
                                key={subject.subject_id}
                                onClick={() => openModal(subject)}
                                className={`
                                cursor-pointer rounded-xl p-0 shadow-lg
                                bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))] 
                                hover:ring-2 hover:shadow-2xl
                                transition-all duration-300 border border-[hsl(var(--border))] 
                                flex flex-col justify-between min-h-[160px]
                                hover:-translate-y-1
                            `}
                                style={{
                                    ...( {
                                        '--tw-ring-color': progressColor,
                                        '--tw-shadow-color': progressColor,
                                    } as React.CSSProperties)
                                }}
                            >
                                <div className={"pt-4 pl-4 pr-4 flex flex-col justify-between h-full"}>
                                    <CardHeader className="p-0 mb-3 flex-grow">
                                        <div className="flex items-start justify-between gap-2">
                                            <CardTitle className="text-lg break-words whitespace-normal font-bold leading-snug">
                                                {subject.subject_name}
                                            </CardTitle>
                                            <div className="flex-shrink-0 pt-1">
                                                {status.icon}
                                            </div>
                                        </div>
                                    </CardHeader>

                                    <div className="space-y-3 mb-4">
                                        <div className="flex items-center gap-3">
                                            <b className={`text-2xl font-extrabold ${status.style}`}>
                                                {subject.exams.length === 0 || !subject.progress ? 0 : subject.progress}%
                                            </b>
                                            <div className="flex-1">
                                                <Progress.Root
                                                    className="relative h-2 w-full overflow-hidden rounded-full bg-[hsl(var(--muted))]"
                                                    value={subject.progress}
                                                >
                                                    <Progress.Indicator
                                                        className="h-full transition-all duration-500 ease-out"
                                                        style={{
                                                            transform: `translateX(-${100 - subject.progress}%)`,
                                                            backgroundColor: progressColor,
                                                        }}
                                                    />
                                                </Progress.Root>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="rounded-b-xl border-t border-[hsl(var(--border))]/50">
                                    <Form
                                        method="post"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <input
                                            type="hidden"
                                            name="subject_id"
                                            value={subject.subject_id}
                                        />
                                        <Button
                                            type="submit"
                                            disabled={submitting}
                                            variant="default"
                                            className={`rounded-b-xl w-full py-4 justify-center text-sm flex items-center gap-1 h-auto font-semibold ${status.style} hover:bg-[hsl(var(--primary))]/10`}
                                            style={{ backgroundColor: progressColor }}
                                        >
                                            {submitting ? (
                                                <span className="flex items-center gap-2 text-[hsl(var(--primary))]">
                                                    <Spinner size={14} /> Generando...
                                                </span>
                                            ) : (
                                                <span className={"text-white flex flex-row"}>
                                                    {status.buttonText} <ArrowRight className="w-4 h-4 ml-1" />
                                                </span>
                                            )}
                                        </Button>
                                    </Form>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            </div>
            {/* ********************************************** */}
            {/* ********** MODAL DETALLADO/EXPANDIDO ********* */}
            {/* ********************************************** */}

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <Portal>
                    <AnimatePresence>
                        {isModalOpen && selectedSubject && (
                            <motion.div
                                className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/50"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                onClick={closeModal}
                            >
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ duration: 0.2, ease: "easeOut" }}
                                    style={{ willChange: 'transform, opacity' }}
                                    className="
                                        relative w-full max-w-4xl max-h-[90vh] overflow-y-auto
                                        rounded-2xl p-6 shadow-xl
                                        bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))]
                                        border border-[hsl(var(--border))]
                                        transition-colors duration-300
                                    "
                                    onClick={(e) => e.stopPropagation()}
                                >

                                    {selectedSubject && (
                                        <div className="space-y-6">
                                            {/* Título y Botón de Examen */}
                                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b pb-4">
                                                <CardTitle className="text-2xl font-bold break-words whitespace-normal text-[hsl(var(--foreground))]">
                                                    {selectedSubject.subject_name}
                                                </CardTitle>

                                                <Form
                                                    method="post"
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    <input
                                                        type="hidden"
                                                        name="subject_id"
                                                        value={selectedSubject.subject_id}
                                                    />
                                                    <Button
                                                        type="submit"
                                                        disabled={isSubjectSubmitting(selectedSubject.subject_id)}
                                                        className="min-w-[180px] rounded bg-primary text-primary-foreground hover:bg-primary/90 transition-colors inline-flex items-center justify-center gap-2 px-4 py-2"
                                                    >
                                                        {isSubjectSubmitting(selectedSubject.subject_id) ? (
                                                            <span className="flex items-center gap-2">
                                                                <Spinner size={14} /> Generando...
                                                            </span>
                                                        ) : (
                                                            <span>{getSubjectStatus(selectedSubject).buttonText}</span>
                                                        )}
                                                    </Button>
                                                </Form>
                                            </div>
                                            {/* ... (Resto del contenido del modal sin cambios) ... */}
                                            <div className="space-y-4">
                                                <h3 className="text-lg font-semibold text-[hsl(var(--foreground))]">Descripción</h3>
                                                <p className="text-sm text-[hsl(var(--muted-foreground))] break-words whitespace-normal">
                                                    {selectedSubject.description}
                                                </p>

                                                <div className="mt-4">
                                                    <h3 className="text-lg font-semibold text-[hsl(var(--foreground))] mb-2">Progreso del Tema</h3>
                                                    <div className="flex items-center gap-3">
                                                        <b className={`text-2xl font-extrabold ${getSubjectStatus(selectedSubject).style}`}>
                                                            {selectedSubject.exams.length === 0 || !selectedSubject.progress ? 0 : selectedSubject.progress}%
                                                        </b>
                                                        <div className="flex-1">
                                                            <Progress.Root
                                                                className="relative h-2 w-full overflow-hidden rounded-full bg-[hsl(var(--muted))]"
                                                                value={selectedSubject.progress}
                                                            >
                                                                <Progress.Indicator
                                                                    className="h-full transition-all duration-500 ease-out"
                                                                    style={{
                                                                        transform: `translateX(-${100 - selectedSubject.progress}%)`,
                                                                        backgroundColor: getProgressColor(selectedSubject.progress),
                                                                    }}
                                                                />
                                                            </Progress.Root>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {selectedSubject.exams.length > 0 && (
                                                <div className="border rounded-lg p-4 bg-[hsl(var(--muted))]/30">
                                                    <h3 className="text-lg font-semibold text-[hsl(var(--foreground))] mb-3 flex items-center gap-2">
                                                        <Eye className="w-5 h-5" /> Historial de Exámenes ({selectedSubject.exams.length})
                                                    </h3>
                                                    <ul className="ml-4 mt-2 list-none space-y-2 overflow-hidden">
                                                        {selectedSubject.exams.map((exam) => (
                                                            <li
                                                                key={exam.id}
                                                                className="flex items-center gap-2 border-b border-[hsl(var(--border))] pb-1"
                                                            >
                                                                <Clock className="text-yellow-500 w-4 h-4" />
                                                                <Link
                                                                    to={`./exam/${exam.id}`}
                                                                    prefetch="intent"
                                                                    className="text-[hsl(var(--foreground))] hover:underline"
                                                                >
                                                                    Examen {exam.id}
                                                                </Link>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                    {selectedSubject.exams.length > 3 && (
                                                        <Button
                                                            variant="link"
                                                            size="sm"
                                                            onClick={() => toggleExpand(selectedSubject.subject_id)}
                                                            className="mt-3 text-primary p-0 h-auto"
                                                        >
                                                            {expandedCards[selectedSubject.subject_id] ? "Ocultar Exámenes" : "Ver Historial Completo"}
                                                        </Button>
                                                    )}
                                                </div>
                                            )}

                                            {selectedSubject.need_to_reforce && (
                                                <div className="border border-red-400 rounded-lg p-4 bg-red-100/30 dark:bg-red-900/30 space-y-3">
                                                    <h3 className="text-lg font-semibold text-red-600 dark:text-red-400 flex items-center gap-2">
                                                        <AlertTriangle className="w-5 h-5" /> Áreas a Reforzar
                                                    </h3>
                                                    <p className="text-sm text-foreground">
                                                        {selectedSubject.need_to_reforce}
                                                    </p>
                                                </div>
                                            )}

                                            {selectedSubject.need_to_reforce && (
                                                <Accordion type="single" collapsible className="w-full">
                                                    <AccordionItem value="item-1">
                                                        <AccordionTrigger className="text-lg font-semibold text-[hsl(var(--foreground))] mb-2">
                                                            Justificación Detallada del Progreso
                                                        </AccordionTrigger>
                                                        <AccordionContent className="text-[hsl(var(--muted-foreground))]">
                                                            <p>{selectedSubject.justification}</p>
                                                        </AccordionContent>
                                                    </AccordionItem>
                                                </Accordion>
                                            )}
                                        </div>
                                    )}
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </Portal>
            </Dialog>

            {/* 3. OVERLAY ANIMADO GLOBAL DE PANTALLA COMPLETA */}
            <AnimatePresence>
                {isGeneratingExam && (
                    <motion.div
                        key="overlay"
                        // 🚀 CLASE CORREGIDA: Uso de top-0, bottom-0, h-screen para asegurar cobertura total del viewport
                        className="fixed top-0 left-0 right-0 bottom-0 z-[3000] h-screen w-screen flex items-center justify-center bg-black bg-opacity-50"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                            <motion.div
                                className="flex flex-col items-center gap-4"
                                initial={{ scale: 0.95, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.95, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                style={{ willChange: 'transform, opacity' }}
                            >
                            <Spinner
                                variant="circle-filled"
                                size={48}
                                className="text-white"
                            />
                            <p className="text-white font-semibold text-lg">
                                {navigation.state === "submitting"
                                    ? "Generando examen, por favor espera..."
                                    : "Cargando examen..."}
                            </p>
                            <p className="text-white text-sm opacity-80">
                                Esto puede tardar unos segundos.
                            </p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// --- Loader, ErrorBoundary y Action (Sin cambios, ya son correctos) ---

export async function loader({ request, params }: LoaderFunctionArgs) {
    if (!params.roadmapId) {
        throw new Response("Este no es un roadmap existente", { status: 404 });
    }

    try {
        const response = await fetchUserRoadmapData(request, params.roadmapId);
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Response(
                errorData.error || "No se pudo cargar el roadmap. Es posible que los datos estén desactualizados.", 
                { status: response.status }
            );
        }
        
        const subjectData: SubjectData[] = await response.json();
        
        if (subjectData.length > 0) {
            return { subjectData, roadmapId: params.roadmapId };
        } else {
            throw new Response("No se han generado los temas para este roadmap", { status: 404 });
        }
    } catch (error) {
        if (error instanceof Response) {
            throw error;
        }
        console.error("Error cargando roadmap:", error);
        throw new Response("Error al cargar el roadmap. Intenta recargar la página.", { status: 500 });
    }
}

// ErrorBoundary
export function ErrorBoundary() {
    const caught = useRouteError();
    const errorMessage = (caught as any)?.data || "Unexpected Error";

    return (
        <div className="text-center mt-10 px-6">
            <h1 className="text-2xl font-bold text-red-500">Error</h1>
            <p className="text-lg text-red-400 mb-4">{errorMessage}</p>
            <p className="text-sm text-muted-foreground mb-6">
                Si acabas de crear este roadmap, intenta recargar la página o volver al curso.
            </p>
            <div className="flex justify-center gap-4 mt-4">
                <Button
                    variant="outline"
                    className="flex-1 max-w-[160px] rounded px-5 py-3 text-base"
                    onClick={() => window.location.reload()}
                >
                    Recargar página
                </Button>
                <Button
                    asChild
                    variant="secondary"
                    className="flex-1 max-w-[160px] rounded px-5 py-3 text-base"
                >
                    <Link to={`./upload_material`} prefetch="intent">Subir material</Link>
                </Button>
                <Button
                    asChild
                    variant="secondary"
                    className="flex-1 max-w-[160px] rounded px-5 py-3 text-base"
                >
                    <Link to=".." prefetch="intent">Volver</Link>
                </Button>
            </div>
        </div>
    );
}

export async function action({ request }: ActionFunctionArgs) {
    const formData = await request.formData();
    const body = Object.fromEntries(formData);

    if (!body.subject_id) {
        return new Response(JSON.stringify({ error: "Falta el ID del tema.", subject_id: body.subject_id }), { status: 400 });
    }

    const response = await generateExam(request, JSON.stringify(body));

    const responseData = await response.json();

    if (response.ok && responseData.id) {
        return redirect(`./exam/${responseData.id}`);
    }

    return {
        error: responseData.error || "Fallo al generar el examen.",
        subject_id: body.subject_id
    };
}
