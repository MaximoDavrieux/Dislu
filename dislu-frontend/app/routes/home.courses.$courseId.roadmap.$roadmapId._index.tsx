import { SubjectData, CourseData } from "./home.courses.$courseId";
import {
    Link,
    useRouteLoaderData,
    useLoaderData,
    Form,
    useActionData,
    useRouteError,
} from "@remix-run/react";
import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { fetchUserRoadmapData } from "~/utils/roadmap.server";
import { generateExam } from "~/utils/subject.server";
import { Button } from "~/components/ui/button";
import * as Progress from "@radix-ui/react-progress";
// Asegúrate de que estos componentes existan en tu librería (Shadcn/Radix):
import { Card, CardHeader, CardTitle, CardContent } from "~/components/ui/card";
import { Spinner } from "~/components/ui/spinner";
import { useEffect, useState, useRef } from "react";
import { Clock, Eye, CheckCircle, AlertTriangle, ArrowRight, X } from "lucide-react"; // Añadido X para el botón de cerrar
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "~/components/ui/accordion";
// import ChatPage from "~/components/chatbot"; // Comentado si no lo tienes ahora
import { Dialog, DialogClose, Portal } from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";

// Asegúrate de que ExamData esté definido en tus tipos
type ExamData = {
    id: string;
    score: number; // Suponemos que es un porcentaje (0-100)
    date: string;
    // ... otros campos de examen
}

export default function Roadmap() {
    const data = useRouteLoaderData<{ courseData: CourseData }>("routes/home.courses.$courseId");
    if (!data) return null;

    const { subjectData, roadmapId } = useLoaderData<{ subjectData: SubjectData[]; roadmapId: string }>();
    const { courseData } = data;
    const roadmapData = courseData.roadmaps.find((r) => r.id === roadmapId);
    const dummy_subject: SubjectData[] = subjectData;

    const generateResponse = useActionData<typeof action>();
    const [loadingIds, setLoadingIds] = useState<{ [key: string]: boolean }>({});
    const [expandedCards, setExpandedCards] = useState<{ [key: string]: boolean }>({});
    const prevExamsRef = useRef<{ [key: string]: number }>({});
    const [selectedSubject, setSelectedSubject] = useState<SubjectData | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // --- Lógica de Manejo de Estados ---
    useEffect(() => {
        dummy_subject.forEach((s) => {
            if (!(s.subject_id in prevExamsRef.current))
                prevExamsRef.current[s.subject_id] = s.exams.length;
        });
    }, [dummy_subject]);

    useEffect(() => {
        dummy_subject.forEach((s) => {
            const prevCount = prevExamsRef.current[s.subject_id] ?? 0;
            const currentCount = s.exams.length;
            // Solo desactivar si un examen fue generado exitosamente (currentCount > prevCount)
            if (currentCount > prevCount)
                setLoadingIds((prev) => ({ ...prev, [s.subject_id]: false }));
            prevExamsRef.current[s.subject_id] = currentCount;
        });
    }, [dummy_subject]);

    const [highlightExamButton, setHighlightExamButton] = useState<string | null>(null);

    useEffect(() => {
        if (!generateResponse) return;

        const subjectId = generateResponse?.subject_id;

        if (generateResponse?.error) {
            alert(generateResponse?.error);
            setLoadingIds((prev) => ({ ...prev, [subjectId]: false })); // Asegura que el spinner se apague en error
            return;
        }

        if (generateResponse?.message && subjectId) {
            setHighlightExamButton(subjectId);
            setTimeout(() => setHighlightExamButton(null), 700);
        }
    }, [generateResponse]);

    useEffect(() => {
        if (!selectedSubject) return;

        const updated = dummy_subject.find(
            (s) => s.subject_id === selectedSubject.subject_id
        );

        if (updated) {
            setSelectedSubject(updated);
        }
    }, [dummy_subject]);

    const toggleExpand = (id: string) =>
        setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));

    const openModal = (subject: SubjectData) => {
        setSelectedSubject(subject);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedSubject(null);
        setExpandedCards({}); // Reiniciar la expansión de exámenes al cerrar
    };

    // Helper para determinar el estado visual de la tarjeta
    const getSubjectStatus = (subject: SubjectData) => {
        if (subject.progress >= 100) {
            return {
                icon: <CheckCircle className="w-5 h-5 text-green-500" />,
                text: "Completado",
                style: "text-green-500",
                buttonText: "Repasar",
            };
        }
        if (subject.exams.length > 0 && subject.progress < 100) {
            return {
                icon: <AlertTriangle className="w-5 h-5 text-amber-500" />,
                text: "Continuar Práctica",
                style: "text-amber-500",
                buttonText: "Continuar",
            };
        }
        return {
            icon: <Clock className="w-5 h-5 text-blue-500" />,
            text: "Comenzar Práctica",
            style: "text-blue-500",
            buttonText: "Comenzar",
        };
    };

    // --- Renderizado Principal ---
    return (
        <div className="space-y-6">
            {/* Header del Roadmap */}
            <div className="flex space-x-2 items-baseline ml-4 mr-4">
                <CardTitle className="text-xl text-[hsl(var(--foreground))]">Roadmap:</CardTitle>
                <CardTitle className="text-xl text-[hsl(var(--foreground))]">{roadmapData?.name}</CardTitle>
            </div>

            {/* Botones de Navegación */}
            <div className="flex justify-end items-center mr-5 mb-4">
                <div className="flex items-center gap-2 bg-muted/40 dark:bg-muted/20 rounded px-3 py-2 shadow-sm">
                    <Button asChild variant="ghost" className="text-base px-5 py-3 rounded">
                        <Link to="..">Volver</Link>
                    </Button>
                    <Button asChild variant="ghost" className="text-base px-5 py-3 rounded">
                        <Link to="./materials">Ver materiales</Link>
                    </Button>
                </div>
            </div>

            {/* Grilla de TARJETAS DE TEMAS (Diseño Propuesto) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 px-4">
                {dummy_subject.map((subject, i) => {
                    const status = getSubjectStatus(subject);
                    const isCompleted = subject.progress >= 100;

                    return (
                        <Card
                            key={subject.subject_id}
                            onClick={() => openModal(subject)}
                            className={`
                                cursor-pointer rounded-xl p-4 shadow-lg
                                bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))]
                                hover:border-[hsl(var(--primary))] hover:shadow-xl
                                transition-all duration-300 border border-[hsl(var(--border))]
                                flex flex-col justify-between
                            `}
                        >
                            {/* TOP: Título y Status */}
                            <CardHeader className="p-0 mb-3">
                                <CardTitle className="text-lg break-words whitespace-normal font-bold leading-snug">
                                    {subject.subject_name}
                                </CardTitle>
                                <div className="flex items-center text-sm mt-1">
                                    {status.icon}
                                    <span className={`ml-2 font-medium ${status.style}`}>
                                        {status.text}
                                    </span>
                                </div>
                            </CardHeader>

                            {/* MIDDLE: Progreso */}
                            <CardContent className="p-0 mb-4">
                                <div className="text-sm text-muted-foreground mb-1">
                                    Progreso: <b className={`font-extrabold ${status.style}`}>{subject.progress}</b>
                                    <b className={`${subject.exams.length == 0 ? "font-extrabold" : "hidden"} ${status.style}`}>0</b>
                                    <b className={`font-extrabold ${status.style}`}>%</b>
                                </div>
                                <Progress.Root
                                    className={`relative h-2 w-full overflow-hidden rounded-full bg-[hsl(var(--muted))]`}
                                    value={subject.progress}
                                >
                                    <Progress.Indicator
                                        className={`h-full transition-transform duration-300`}
                                        style={{
                                            transform: `translateX(-${100 - subject.progress}%)`,
                                            backgroundColor: isCompleted ? "hsl(var(--success))" : "hsl(var(--primary))"
                                        }}
                                    />
                                </Progress.Root>
                            </CardContent>

                            {/* BOTTOM: Cosas a Reforzar y Botón de Acción */}
                            <div className="flex justify-between items-center mt-auto pt-2 border-t border-[hsl(var(--border))]/50">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="p-1 h-auto text-sm flex items-center gap-1 text-primary hover:text-primary/80"
                                >
                                    {status.buttonText} <ArrowRight className="w-4 h-4 ml-1" />
                                </Button>
                            </div>
                        </Card>
                    );
                })}
            </div>

            {/* ********************************************** */}
            {/* ********** MODAL DETALLADO/EXPANDIDO ********* */}
            {/* ********************************************** */}

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <Portal>
                    <AnimatePresence>
                        {isModalOpen && (
                            <motion.div
                                className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/50"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                onClick={closeModal}
                            >
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ duration: 0.25, ease: "easeOut" }}
                                    className="
                                        relative w-full max-w-4xl max-h-[90vh] overflow-y-auto
                                        rounded-2xl p-6 shadow-xl
                                        bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))]
                                        border border-[hsl(var(--border))]
                                        transition-colors duration-300
                                    "
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <button
                                        onClick={closeModal}
                                        className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        <X className="h-6 w-6" />
                                    </button>

                                    {selectedSubject && (
                                        <div className="space-y-6">
                                            {/* Título y Botón de Examen */}
                                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b pb-4">
                                                <CardTitle className="text-2xl font-bold break-words whitespace-normal text-[hsl(var(--foreground))]">
                                                    {selectedSubject.subject_name}
                                                </CardTitle>

                                                <Form
                                                    method="post"
                                                    onSubmit={() =>
                                                        setLoadingIds((prev) => ({
                                                            ...prev,
                                                            [selectedSubject.subject_id]: true,
                                                        }))
                                                    }
                                                >
                                                    <input
                                                        type="hidden"
                                                        name="subject_id"
                                                        value={selectedSubject.subject_id}
                                                    />
                                                    <Button
                                                        type="submit"
                                                        disabled={loadingIds[selectedSubject.subject_id]}
                                                        className="min-w-[180px] rounded bg-primary text-primary-foreground hover:bg-primary/90 transition-colors inline-flex items-center justify-center gap-2 px-4 py-2"
                                                    >
                                                        {loadingIds[selectedSubject.subject_id] ? (
                                                            <span className="flex items-center gap-2">
                                                                <Spinner size={14} /> Generando...
                                                            </span>
                                                        ) : (
                                                            <span>Generar Nuevo Examen</span>
                                                        )}
                                                    </Button>
                                                </Form>
                                            </div>

                                            {/* Descripción y Progreso */}
                                            <div className="space-y-4">
                                                <h3 className="text-lg font-semibold text-[hsl(var(--foreground))]">Descripción</h3>
                                                <p className="text-sm text-[hsl(var(--muted-foreground))] break-words whitespace-normal">
                                                    {selectedSubject.description}
                                                </p>

                                                <div className="mt-4">
                                                    <h3 className="text-lg font-semibold text-[hsl(var(--foreground))] mb-2">Progreso del Tema</h3>
                                                    <div className="flex items-center space-x-3">
                                                        <Progress.Root
                                                            className="relative h-3 w-full max-w-sm overflow-hidden rounded-full bg-[hsl(var(--muted))]"
                                                            value={selectedSubject.progress}
                                                        >
                                                            <Progress.Indicator
                                                                className="h-full transition-transform duration-300"
                                                                style={{
                                                                    transform: `translateX(-${100 - selectedSubject.progress}%)`,
                                                                    backgroundColor: selectedSubject.progress >= 100 ? "hsl(var(--success))" : "hsl(var(--primary))"
                                                                }}
                                                            />
                                                        </Progress.Root>
                                                        <span className="text-base font-medium text-[hsl(var(--foreground))]">
                                                            {selectedSubject.progress}%
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Historial de Exámenes */}
                                            {selectedSubject.exams.length > 0 && (
                                                <div className="border rounded-lg p-4 bg-[hsl(var(--muted))]/30">
                                                    <h3 className="text-lg font-semibold text-[hsl(var(--foreground))] mb-3 flex items-center gap-2">
                                                        <Eye className="w-5 h-5" /> Historial de Exámenes ({selectedSubject.exams.length})
                                                    </h3>

                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className={`
    flex items-center gap-2 mb-2 border border-[hsl(var(--border))]
    text-[hsl(var(--foreground))] hover:bg-[hsl(var(--accent))]/30
    transition-all duration-500 relative
    ${highlightExamButton === selectedSubject.subject_id
                                                            ? "ring-4 ring-green-500/60 shadow-lg shadow-green-500/40 scale-[1.03]"
                                                            : ""
                                                        }
`}
                                                        onClick={() => toggleExpand(selectedSubject.subject_id)}
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                        {expandedCards[selectedSubject.subject_id]
                                                            ? "Ocultar exámenes"
                                                            : "Ver exámenes"}
                                                    </Button>

                                                    {expandedCards[selectedSubject.subject_id] && (
                                                        <ul className="ml-4 mt-2 list-none space-y-2 overflow-hidden">
                                                            {selectedSubject.exams.map((exam) => (
                                                                <li
                                                                    key={exam.id}
                                                                    className="flex items-center gap-2 border-b border-[hsl(var(--border))] pb-1"
                                                                >
                                                                    <Clock className="text-yellow-500 w-4 h-4" />
                                                                    <Link
                                                                        to={`./exam/${exam.id}`}
                                                                        className="text-[hsl(var(--foreground))] hover:underline"
                                                                    >
                                                                        Examen {exam.id}
                                                                    </Link>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    )}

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

                                            {/* Cosas a Reforzar (Destacado) */}
                                            {selectedSubject.need_to_reforce && (
                                                <div className="border border-red-400 rounded-lg p-4 bg-red-100/30 dark:bg-red-900/30 space-y-3">
                                                    <h3 className="text-lg font-semibold text-red-600 dark:text-red-400 flex items-center gap-2">
                                                        <AlertTriangle className="w-5 h-5" /> Áreas a Reforzar
                                                    </h3>
                                                    <p className="text-sm text-foreground">
                                                        {selectedSubject.need_to_reforce}
                                                    </p>
                                                    <Button className="mt-2 bg-red-600 hover:bg-red-700 text-white">
                                                        Practicar Solo lo a Reforzar
                                                    </Button>
                                                </div>
                                            )}

                                            {/* Justificación (Acordeón) */}
                                            <Accordion type="single" collapsible className="w-full">
                                                <AccordionItem value="item-1">
                                                    <AccordionTrigger className="text-[hsl(var(--foreground))] font-semibold">
                                                        Justificación Detallada del Progreso
                                                    </AccordionTrigger>
                                                    <AccordionContent className="text-[hsl(var(--muted-foreground))]">
                                                        <p>{selectedSubject.justification}</p>
                                                    </AccordionContent>
                                                </AccordionItem>
                                            </Accordion>
                                        </div>
                                    )}
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </Portal>
            </Dialog>

            {/* <ChatPage roadmapId={roadmapId} /> */}
        </div>
    );
}

// --- Loader, ErrorBoundary y Action (Mantienen la lógica original) ---
export async function loader({ request, params }: LoaderFunctionArgs) {
    if (params.roadmapId) {
        const subjectData: SubjectData[] = await (
            await fetchUserRoadmapData(request, params.roadmapId)
        ).json();
        if (subjectData.length > 0)
            return { subjectData, roadmapId: params.roadmapId };
        else throw new Response("No se han generado los temas para este roadmap", { status: 404 });
    } else throw new Response("Este no es un roadmap existente", { status: 404 });
}

export function ErrorBoundary() {
    const caught = useRouteError();
    const errorMessage = (caught as any)?.data || "Unexpected Error";

    return (
        <div className="text-center mt-10">
            <h1 className="text-2xl font-bold text-red-500">Error</h1>
            <p className="text-lg text-red-400">{errorMessage}</p>
            <div className="flex justify-center gap-4 mt-4">
                <Button
                    asChild
                    variant="secondary"
                    className="flex-1 max-w-[160px] rounded px-5 py-3 text-base"
                >
                    <Link to={`./upload_material`}>Subir material</Link>
                </Button>
                <Button
                    asChild
                    variant="secondary"
                    className="flex-1 max-w-[160px] rounded px-5 py-3 text-base"
                >
                    <Link to="..">Volver</Link>
                </Button>
            </div>
        </div>
    );
}

export async function action({ request }: ActionFunctionArgs) {
    const body = Object.fromEntries(await request.formData());
    const response = await generateExam(request, JSON.stringify(body));
    return { ...(await response.json()), subject_id: body.subject_id };
}