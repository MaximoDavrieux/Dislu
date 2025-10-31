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
import { CardHeader, CardTitle } from "~/components/ui/card";
import { Spinner } from "~/components/ui/spinner";
import { useEffect, useState, useRef } from "react";
import { Clock, Eye } from "lucide-react";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "~/components/ui/accordion";
import ChatPage from "~/components/chatbot";
import { Dialog, DialogClose, Portal } from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";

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

    // Hover modal
    const [hoveredSubject, setHoveredSubject] = useState<SubjectData | null>(null);
    const [hoveredPosition, setHoveredPosition] = useState<{ x: number; y: number } | null>(null);
    const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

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
            if (currentCount > prevCount)
                setLoadingIds((prev) => ({ ...prev, [s.subject_id]: false }));
            prevExamsRef.current[s.subject_id] = currentCount;
        });
    }, [dummy_subject]);

    const [highlightExamButton, setHighlightExamButton] = useState<string | null>(null);

    useEffect(() => {
        if (!generateResponse) return;

        const msg = generateResponse?.message ?? generateResponse?.error;
        const subjectId = generateResponse?.subject_id;

        // Si hubo un error, mostrar el alert
        if (generateResponse?.error) {
            alert(msg);
            return;
        }

        // Si fue exitoso, resaltar el botón de exámenes
        if (generateResponse?.message && subjectId) {
            setHighlightExamButton(subjectId);

            // Desactivar el highlight luego de unos segundos
            setTimeout(() => setHighlightExamButton(null), 700);
        }
    }, [generateResponse]);

    // Cuando cambia subjectData (por un nuevo examen), actualizar el subject seleccionado si sigue abierto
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
    };

    // Hover handlers
    const handleMouseEnter = (subject: SubjectData, event: React.MouseEvent<HTMLDivElement>) => {
        const target = event.currentTarget;
        const rect = target.getBoundingClientRect();

        if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);

        hoverTimeoutRef.current = setTimeout(() => {
            // Creamos un elemento temporal para medir el hoverModal
            const temp = document.createElement("div");
            temp.className =
                "fixed opacity-0 pointer-events-none max-w-sm p-4 text-sm";
            temp.innerText = subject.description || "";
            document.body.appendChild(temp);

            const modalRect = temp.getBoundingClientRect();
            document.body.removeChild(temp);

            const modalWidth = modalRect.width;
            const modalHeight = modalRect.height;

            // Coordenadas iniciales: centro del target
            let left = rect.left + rect.width / 2 - modalWidth / 2;
            let top = rect.top + rect.height / 2 - modalHeight / 2;

            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;
            const padding = 16;

            // Mantener dentro del viewport
            if (left < padding) left = padding;
            if (left + modalWidth > viewportWidth - padding)
                left = viewportWidth - modalWidth - padding;
            if (top < padding) top = padding;
            if (top + modalHeight > viewportHeight - padding)
                top = viewportHeight - modalHeight - padding;

            setHoveredSubject(subject);
            setHoveredPosition({ x: left, y: top });
        }, 1000);
    };

    const handleMouseLeave = () => {
        if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
        setHoveredSubject(null);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex space-x-2 items-baseline ml-4 mr-4">
                <CardTitle className="text-xl text-[hsl(var(--foreground))]">Roadmap:</CardTitle>
                <CardTitle className="text-xl text-[hsl(var(--foreground))]">{roadmapData?.name}</CardTitle>
            </div>

            <div className="flex justify-end items-center mr-5 mb-4">
                <div className="flex items-center gap-2 bg-muted/40 dark:bg-muted/20 rounded px-3 py-2 shadow-sm">
                    <Button
                        asChild
                        variant="ghost"
                        className="text-base px-5 py-3 rounded"
                    >
                        <Link to="..">Volver</Link>
                    </Button>
                    <Button
                        asChild
                        variant="ghost"
                        className="text-base px-5 py-3 rounded"
                    >
                        <Link to="./materials">Ver materiales</Link>
                    </Button>
                    {/*<Button asChild className="flex-1 max-w-[160px] rounded">
                    <Link to="./chatbot">Chatbot</Link>
                </Button>*/}
                </div>
            </div>
            {/* Grilla de tarjetas */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 px-4">
                {dummy_subject.map((subject, i) => (
                    <div
                        key={subject.subject_id}
                        onClick={() => openModal(subject)}
                        onMouseEnter={(e) => handleMouseEnter(subject, e)}
                        onMouseLeave={handleMouseLeave}
                        className="
    cursor-pointer rounded-2xl shadow-md p-4
    bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))]
    hover:bg-[hsl(var(--muted))]
    flex flex-col justify-between min-h-[112px]
    transition-all duration-300
  "
                    >
                        {/* Contenedor del título */}
                        <div className="flex-1 flex items-center justify-center text-center">
                            <CardTitle className="break-words whitespace-normal leading-tight">
                                #{i + 1} - {subject.subject_name}
                            </CardTitle>
                        </div>

                        {/* frase */}
                        <p
                            className={`text-sm text-center mt-2 ${subject.exams.length > 0 ? "text-green-500" : "text-amber-500"
                                }`}
                        >
                            {subject.exams.length > 0 ? "Seguí practicando!" : "Comenzá a practicar!"}
                        </p>
                    </div>


                ))}
            </div>

            {/* Hover Modal */}
            <AnimatePresence>
                {hoveredSubject && hoveredPosition && (
                    <motion.div
                        key={hoveredSubject.subject_id}
                        className="fixed z-50 pointer-events-none"
                        style={{
                            left: hoveredPosition.x,
                            top: hoveredPosition.y,
                            transform: "translate(-50%, -50%)", // centrado exacto
                        }}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                    >
                        <div className="bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))] shadow-lg rounded-xl p-4 w-[340px] max-w-sm">
                            <p className="text-left text-sm leading-snug">
                                {hoveredSubject.description}
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Modal clickeable centrado en pantalla */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <Portal>
                    <AnimatePresence>
                        {isModalOpen && (
                            <motion.div
                                className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/50"
                                style={{
                                    left: "var(--sidebar-width, 16rem)", // ancho del sidebar
                                    width: "calc(100% - var(--sidebar-width, 16rem))",
                                }}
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
                    relative w-full max-w-[800px] max-h-[80vh] overflow-y-auto
                    rounded-2xl p-6 shadow-xl
                    bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))]
                    border border-[hsl(var(--border))]
                    transition-colors duration-300
                  "
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <DialogClose asChild>
                                        {/* boton de close */}
                                    </DialogClose>

                                    {selectedSubject && (
                                        <>
                                            <div className="flex items-start justify-between w-full mb-4">
                                                <CardTitle className="text-xl font-semibold break-words whitespace-normal text-[hsl(var(--foreground))]">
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
                                                        className="flex-1 max-w-[160px] rounded bg-primary text-primary-foreground hover:bg-primary/90 transition-colors min-w-[180px] inline-flex items-center justify-center gap-2 px-4 py-2"
                                                    >
                                                        {loadingIds[selectedSubject.subject_id] ? (
                                                            <span className="flex items-center gap-2">
                                                                <Spinner size={14} /> Generando...
                                                            </span>
                                                        ) : (
                                                            <span>Generar nuevo examen</span>
                                                        )}
                                                    </Button>
                                                </Form>
                                            </div>

                                            <p className="text-sm text-[hsl(var(--muted-foreground))] break-words whitespace-normal mb-3">
                                                {selectedSubject.description}
                                            </p>

                                            {selectedSubject.exams.length > 0 && (
                                                <>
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
                                                </>
                                            )}

                                            {selectedSubject.exams.length > 0 && (
                                                <div className="mt-4">
                                                    <CardHeader className="pb-1">
                                                        <CardTitle className="text-base font-medium text-[hsl(var(--foreground))]">
                                                            Progreso
                                                        </CardTitle>
                                                    </CardHeader>
                                                    <div className="flex items-center space-x-2 mb-2">
                                                        <Progress.Root
                                                            className="
                                relative h-4 w-full max-w-[300px]
                                overflow-hidden rounded-full
                                bg-[hsl(var(--muted))]
                              "
                                                            value={selectedSubject.progress}
                                                        >
                                                            <Progress.Indicator
                                                                className="
                                  h-full bg-[hsl(var(--primary))]
                                  transition-transform duration-300
                                "
                                                                style={{
                                                                    transform: `translateX(-${100 - selectedSubject.progress}%)`,
                                                                }}
                                                            />
                                                        </Progress.Root>
                                                        <span className="text-sm text-[hsl(var(--muted-foreground))]">
                                                            {selectedSubject.progress}%
                                                        </span>
                                                    </div>

                                                    <Accordion type="single" collapsible className="w-full mt-2">
                                                        <AccordionItem value="item-1">
                                                            <AccordionTrigger className="text-[hsl(var(--foreground))]">
                                                                Justificación del progreso
                                                            </AccordionTrigger>
                                                            <AccordionContent className="text-[hsl(var(--muted-foreground))]">
                                                                <p>{selectedSubject.justification}</p>
                                                            </AccordionContent>
                                                        </AccordionItem>

                                                        <AccordionItem value="item-2">
                                                            <AccordionTrigger className="text-[hsl(var(--foreground))]">
                                                                Qué se necesita reforzar
                                                            </AccordionTrigger>
                                                            <AccordionContent className="text-[hsl(var(--muted-foreground))]">
                                                                <p>{selectedSubject.need_to_reforce}</p>
                                                            </AccordionContent>
                                                        </AccordionItem>
                                                    </Accordion>
                                                </div>
                                            )}
                                        </>
                                    )}
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </Portal>
            </Dialog>

            <ChatPage roadmapId={roadmapId} />
        </div>
    );
}

// Loader, ErrorBoundary y action
export async function loader({ request, params }: LoaderFunctionArgs) {
    if (params.roadmapId) {
        const subjectData: SubjectData[] = await (
            await fetchUserRoadmapData(request, params.roadmapId)
        ).json();
        if (subjectData.length > 0)
            return { subjectData, roadmapId: params.roadmapId };
        else throw { message: "No se han generado los temas para este roadmap" };
    } else throw { message: "Este no es un roadmap existente" };
}

export function ErrorBoundary() {
    const caught = useRouteError();
    if ((caught as any)?.message) {
        return (
            <div className="text-center mt-10">
                <h1 className="text-2xl font-bold text-red-500">
                    {(caught as any).message}
                </h1>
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
    return (
        <div className="text-center mt-10">
            <h1 className="text-2xl font-bold text-red-500">Unexpected Error</h1>
            <p>{(caught as Error)?.message}</p>
        </div>
    );
}

export async function action({ request }: ActionFunctionArgs) {
    const body = Object.fromEntries(await request.formData());
    const response = await generateExam(request, JSON.stringify(body));
    return { ...(await response.json()), subject_id: body.subject_id };
}
