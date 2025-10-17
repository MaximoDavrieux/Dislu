import { RoadmapData, SubjectData, CourseData } from "./home.courses.$courseId";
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
import { CheckCircle, Clock, Eye } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "~/components/ui/accordion";
import ChatPage from "~/components/chatbot";
import { Dialog, DialogContent, DialogClose, DialogPortal } from "~/components/ui/dialog";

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

    useEffect(() => {
        if (!generateResponse) return;
        const msg = generateResponse?.message ?? generateResponse?.error;
        if (msg) alert(msg);
    }, [generateResponse]);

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

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex space-x-2 items-baseline ml-4 mr-4">
                <CardTitle className="text-xl">Roadmap:</CardTitle>
                <CardTitle className="text-2xl">{roadmapData?.name}</CardTitle>
            </div>
            <div className="flex gap-2 justify-end ml-4 mr-4">
                <Button asChild variant="secondary" className="flex-1 max-w-[160px] rounded">
                    <Link to="..">Volver</Link>
                </Button>
                <Button asChild className="flex-1 max-w-[160px] rounded">
                    <Link to="./chatbot">Chatbot</Link>
                </Button>
            </div>

            {/* Grilla de tarjetas */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 px-4">
                {dummy_subject.map((subject, i) => (
                    <div
                        key={subject.subject_id}
                        onClick={() => openModal(subject)}
                        className="cursor-pointer rounded-2xl shadow-md p-4 bg-card hover:bg-muted text-card-foreground flex items-center justify-center h-28 transition-all duration-300"
                    >
                        <CardTitle className="text-center break-words whitespace-normal leading-tight">
                            #{i + 1} - {subject.subject_name}
                        </CardTitle>
                    </div>
                ))}
            </div>

            {/* Modal centrado absoluto en la ventana */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogPortal>
                    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50">
                        <DialogContent className="relative w-full max-w-[800px] max-h-[80vh] overflow-y-auto rounded-2xl p-6 bg-card shadow-lg">
                            <DialogClose asChild>
                                <button className="absolute right-4 top-4 text-gray-500 hover:text-gray-700">✕</button>
                            </DialogClose>
                            {selectedSubject && (
                                <>
                                    <div className="flex items-start justify-between w-full mb-2">
                                        <CardTitle className="text-xl font-semibold break-words whitespace-normal">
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
                                                className="inline-flex items-center gap-2 rounded bg-primary text-white px-4 py-2 hover:bg-primary/90 transition-colors min-w-[180px]"
                                            >
                                                {loadingIds[selectedSubject.subject_id] ? (
                                                    <span className="flex items-center gap-2 text-gray-100">
                                                        <Spinner size={14} className="text-gray-100" /> Generando...
                                                    </span>
                                                ) : (
                                                    <span>Generar nuevo examen</span>
                                                )}
                                            </Button>
                                        </Form>
                                    </div>

                                    <p className="text-sm text-muted-foreground break-words whitespace-normal mb-2">
                                        {selectedSubject.description}
                                    </p>

                                    {selectedSubject.exams.length > 0 && (
                                        <>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="flex items-center gap-2 mb-2"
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
                                                            className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-700 pb-1"
                                                        >
                                                            <Clock className="text-yellow-500 w-4 h-4" />
                                                            <Link
                                                                to={`./exam/${exam.id}`}
                                                                className="text-[var(--text)] dark:text-white hover:underline"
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
                                        <div className="mt-2">
                                            <CardHeader className="pb-1">
                                                <CardTitle className="text-base font-medium">
                                                    Progreso
                                                </CardTitle>
                                            </CardHeader>
                                            <div className="flex items-center space-x-2 mb-2">
                                                <Progress.Root
                                                    className="relative h-4 w-full max-w-[300px] overflow-hidden rounded-full bg-gray-200"
                                                    value={selectedSubject.progress}
                                                >
                                                    <Progress.Indicator
                                                        className="h-full bg-blue-500 transition-transform duration-300"
                                                        style={{
                                                            transform: `translateX(-${
                                                                100 - selectedSubject.progress
                                                            }%)`,
                                                        }}
                                                    />
                                                </Progress.Root>
                                                {selectedSubject.progress}%
                                            </div>

                                            <Accordion type="single" collapsible className="w-full mt-2">
                                                <AccordionItem value="item-1">
                                                    <AccordionTrigger>
                                                        Justificación del progreso
                                                    </AccordionTrigger>
                                                    <AccordionContent className="flex flex-col gap-4">
                                                        <p>{selectedSubject.justification}</p>
                                                    </AccordionContent>
                                                </AccordionItem>
                                                <AccordionItem value="item-2">
                                                    <AccordionTrigger>
                                                        Qué se necesita reforzar
                                                    </AccordionTrigger>
                                                    <AccordionContent className="flex flex-col gap-4">
                                                        <p>{selectedSubject.need_to_reforce}</p>
                                                    </AccordionContent>
                                                </AccordionItem>
                                            </Accordion>
                                        </div>
                                    )}
                                </>
                            )}
                        </DialogContent>
                    </div>
                </DialogPortal>
            </Dialog>

            <ChatPage roadmapId={roadmapId} />
        </div>
    );
}

// Loader, ErrorBoundary y action idénticos a los originales
export async function loader({ request, params }: LoaderFunctionArgs) {
    if (params.roadmapId) {
        const subjectData: SubjectData[] = await (
            await fetchUserRoadmapData(request, params.roadmapId)
        ).json();
        if (subjectData.length > 0)
            return { subjectData, roadmapId: params.roadmapId };
        else throw { message: "El roadmap no tiene materiales cargados" };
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
