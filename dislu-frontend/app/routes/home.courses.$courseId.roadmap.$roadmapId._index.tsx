import { RoadmapData, SubjectData, CourseData } from "./home.courses.$courseId";
import { Link, useRouteLoaderData, useLoaderData, Form, useActionData } from "@remix-run/react";
import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { fetchUserRoadmapData } from "~/utils/roadmap.server";
import { generateExam } from "~/utils/subject.server";
import { Button } from "~/components/ui/button";
import * as Progress from "@radix-ui/react-progress";
import { CardHeader, CardTitle } from "~/components/ui/card";
import { Spinner } from "~/components/ui/spinner";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState, useRef } from "react";
import { ChevronDown, ChevronUp, CheckCircle, Clock, Eye } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "~/components/ui/accordion";
import { useRouteError } from "@remix-run/react";
import ChatPage from "~/components/chatbot";
export default function Roadmap() {
    const data = useRouteLoaderData<{ courseData: CourseData }>(
        "routes/home.courses.$courseId"
    );
    if (!data) return null;

    const { subjectData, roadmapId } = useLoaderData<{
        subjectData: SubjectData[];
        roadmapId: string;
    }>();

    const { courseData } = data;
    const roadmapData = courseData.roadmaps.find((r) => r.id === roadmapId);
    const dummy_subject: SubjectData[] = subjectData;

    const generateResponse = useActionData<typeof action>();

    const [loadingIds, setLoadingIds] = useState<{ [key: string]: boolean }>({});
    const [currentIndex, setCurrentIndex] = useState(0);
    const [expandedCards, setExpandedCards] = useState<{ [key: string]: boolean }>({});
    const prevExamsRef = useRef<{ [key: string]: number }>({});

    useEffect(() => {
        dummy_subject.forEach((s) => {
            if (!(s.subject_id in prevExamsRef.current)) {
                prevExamsRef.current[s.subject_id] = s.exams.length;
            }
        });
    }, [dummy_subject]);

    useEffect(() => {
        dummy_subject.forEach((s) => {
            const prevCount = prevExamsRef.current[s.subject_id] ?? 0;
            const currentCount = s.exams.length;
            if (currentCount > prevCount) {
                setLoadingIds((prev) => ({ ...prev, [s.subject_id]: false }));
            }
            prevExamsRef.current[s.subject_id] = currentCount;
        });
    }, [dummy_subject]);

    useEffect(() => {
        if (!generateResponse) return;
        const msg = generateResponse?.message ?? generateResponse?.error;
        if (msg) alert(msg);
    }, [generateResponse]);

    const handlePrev = () => {
        setCurrentIndex((prev) => (prev === 0 ? dummy_subject.length - 1 : prev - 1));
    };

    const handleNext = () => {
        setCurrentIndex((prev) => (prev === dummy_subject.length - 1 ? 0 : prev + 1));
    };

    const toggleExpand = (id: string) => {
        setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    return (
        <div className="@container/main space-y-6  ml-4 mr-4">
            <div className="flex space-x-2 items-baseline">
                <CardTitle className="text-xl">Roadmap:</CardTitle>
                <CardTitle className="text-2xl">{roadmapData?.name}</CardTitle>
            </div>
            <div className="@container/main flex gap-2 justify-end">
                <Button asChild variant="secondary" className="flex-1 max-w-[160px] rounded">
                    <Link to="..">Volver</Link>
                </Button>
                <Button asChild className="flex-1 max-w-[160px] rounded">
                    <Link to="./chatbot">Chatbot</Link>
                </Button>
            </div>

            {/* Carousel vertical */}
            <div className="relative flex flex-col items-center py-6">
                <div className="relative w-full max-w-3xl flex justify-center">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentIndex}
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -40 }}
                            transition={{ duration: 0.4 }}
                            className="relative w-full max-w-2xl bg-card text-card-foreground rounded-2xl shadow-md p-6 flex flex-col gap-4"
                        >
                            {/* Flecha arriba */}
                            <button
                                onClick={handlePrev}
                                className="absolute -top-5 left-1/2 -translate-x-1/2 bg-gray-200 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-full p-2 shadow-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-all z-10"
                            >
                                <ChevronUp className="w-5 h-5" />
                            </button>

                            {/* Header con título y botón generar */}
                            <div className="flex items-start justify-between w-full">
                                <CardTitle className="text-xl font-semibold">
                                    #{currentIndex + 1}/{dummy_subject.length} - {dummy_subject[currentIndex].subject_name}
                                </CardTitle>
                                <Form
                                    method="post"
                                    onSubmit={() =>
                                        setLoadingIds((prev) => ({
                                            ...prev,
                                            [dummy_subject[currentIndex].subject_id]: true,
                                        }))
                                    }
                                >
                                    <input
                                        type="hidden"
                                        name="subject_id"
                                        value={dummy_subject[currentIndex].subject_id}
                                    />
                                    <Button
                                        type="submit"
                                        disabled={loadingIds[dummy_subject[currentIndex].subject_id]}
                                        className="inline-flex items-center gap-2 rounded bg-primary text-white px-4 py-2 hover:bg-primary/90 transition-colors min-w-[180px]"
                                    >
                                        <AnimatePresence mode="wait" initial={false}>
                                            {loadingIds[dummy_subject[currentIndex].subject_id] ? (
                                                <motion.span
                                                    key="loading"
                                                    className="flex items-center gap-2 text-gray-100"
                                                    initial={{ opacity: 0, scale: 0.95 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 0.95 }}
                                                    transition={{ duration: 0.2 }}
                                                >
                                                    <Spinner size={14} className="text-gray-100" />
                                                    Generando...
                                                </motion.span>
                                            ) : (
                                                <motion.span
                                                    key="idle"
                                                    initial={{ opacity: 0, scale: 0.95 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 0.95 }}
                                                    transition={{ duration: 0.2 }}
                                                >
                                                    Generar nuevo examen
                                                </motion.span>
                                            )}
                                        </AnimatePresence>
                                    </Button>
                                </Form>
                            </div>

                            {/* Descripción */}
                            <p className="text-sm text-muted-foreground">
                                {dummy_subject[currentIndex].description}
                            </p>

                            {/* Botón ver examenes */}
                            {dummy_subject[currentIndex].exams.length > 0 && (
                                <div>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="flex items-center gap-2 mt-2"
                                        onClick={() =>
                                            toggleExpand(dummy_subject[currentIndex].subject_id)
                                        }
                                    >
                                        <Eye className="w-4 h-4" />
                                        {expandedCards[dummy_subject[currentIndex].subject_id]
                                            ? "Ocultar exámenes"
                                            : "Ver exámenes"}
                                    </Button>

                                    <AnimatePresence>
                                        {expandedCards[dummy_subject[currentIndex].subject_id] && (
                                            <motion.ul
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: "auto" }}
                                                exit={{ opacity: 0, height: 0 }}
                                                transition={{ duration: 0.3 }}
                                                className="ml-4 mt-2 list-none space-y-2 overflow-hidden"
                                            >
                                                {dummy_subject[currentIndex].exams.map((exam) => (
                                                    <li
                                                        key={exam.id}
                                                        className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-700 pb-1"
                                                    >
                                                        {exam.completed ? (
                                                            <CheckCircle className="text-green-500 w-4 h-4" />
                                                        ) : (
                                                            <Clock className="text-yellow-500 w-4 h-4" />
                                                        )}
                                                        <Link
                                                            to={`./exam/${exam.id}`}
                                                            className="text-[var(--text)] dark:text-white hover:underline"
                                                        >
                                                            Examen {exam.id}
                                                        </Link>
                                                    </li>
                                                ))}
                                            </motion.ul>
                                        )}
                                    </AnimatePresence>
                                </div>
                            )}

                            {/* Progreso */}
                            {dummy_subject[currentIndex].exams.length > 0 && (
                                <div className="mt-2">
                                    <CardHeader className="pb-1">
                                        <CardTitle className="text-base font-medium">
                                            Progreso
                                        </CardTitle>
                                    </CardHeader>
                                    <div className="flex items-center space-x-2">
                                        <Progress.Root
                                            className="relative h-4 w-full max-w-[300px] overflow-hidden rounded-full bg-gray-200"
                                            value={dummy_subject[currentIndex].progress}
                                        >
                                            <Progress.Indicator
                                                className="h-full bg-blue-500 transition-transform duration-300"
                                                style={{
                                                    transform: `translateX(-${100 - dummy_subject[currentIndex].progress
                                                        }%)`,
                                                }}
                                            />
                                        </Progress.Root>
                                        {dummy_subject[currentIndex].progress}%
                                    </div>
                                    <Accordion
                                        type="single"
                                        collapsible
                                        className="w-full"
                                        defaultValue="item-1">
                                        <AccordionItem value="item-1">
                                            <AccordionTrigger>Justifacion del progreso</AccordionTrigger>
                                            <AccordionContent className="flex flex-col gap-4 ">
                                                <p>{dummy_subject[currentIndex].justification}</p>
                                            </AccordionContent>
                                        </AccordionItem>
                                        <AccordionItem value="item-2">
                                            <AccordionTrigger>Que se necesita reforzar</AccordionTrigger>
                                            <AccordionContent className="flex flex-col gap-4 ">
                                                <p>{dummy_subject[currentIndex].need_to_reforce}</p>
                                            </AccordionContent>
                                        </AccordionItem>

                                    </Accordion>
                                </div>
                            )}

                            {/* Flecha abajo */}
                            <button
                                onClick={handleNext}
                                className="absolute -bottom-5 left-1/2 -translate-x-1/2 bg-gray-200 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-full p-2 shadow-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-all z-10"
                            >
                                <ChevronDown className="w-5 h-5" />
                            </button>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>

            <ChatPage roadmapId={roadmapId} />
        </div>
    );
}

export async function loader({ request, params }: LoaderFunctionArgs) {
    if (params.roadmapId) {
        const subjectData: SubjectData[] = await (
            await fetchUserRoadmapData(request, params.roadmapId)
        ).json();
        if (subjectData.length > 0) {
            return {
                subjectData,
                roadmapId: params.roadmapId,
            };
        }
        else throw {
            message: "El roadmap no tiene materiales cargados",
        }
    } else throw {
        message: "Este no es un roadmap existente",
    }

}

export function ErrorBoundary() {
    const caught = useRouteError();

    if ((caught as any)?.message) {
        return (
            <div className="text-center mt-10">
                <h1 className="text-2xl font-bold text-red-500">
                    {(caught as any).message}
                </h1>

                <div>
                    <Button
                        asChild
                        variant="secondary"
                        className="flex-1 max-w-[160px] rounded px-5 py-3 text-base"
                    >

                        <Link
                            to={`./upload_material`}
                        >
                            Subir material
                        </Link>
                    </Button>
                    <Button
                        asChild
                        variant="secondary"
                        className="flex-1 max-w-[160px] rounded px-5 py-3 text-base"
                    >
                        <Link to="..">Volver</Link>
                    </Button>

                </div>
            </div>)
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
/*
function convertSubjectToCard(
    sections: SubjectData[],
    loadingIds: { [key: string]: boolean },
    setLoadingIds: React.Dispatch<React.SetStateAction<{ [key: string]: boolean }>>
) {
    const cards: CardData[] = sections.map((item) => {
        const isSubmitting = loadingIds[item.subject_id] === true;

        const handleSubmit = () => {
            setLoadingIds((prev) => ({ ...prev, [item.subject_id]: true }));
        };

        return {
            title: item.subject_name,
            description: item.description,
            value: (
                <ul className="ml-4 list-disc space-y-1">
                    {item.exams.map((exam) => (
                        <li key={exam.id} className="ml-4 list-disc">
                            <Link
                                to={`./exam/${exam.id}`}
                                className="text-[var(--text)] dark:text-white hover:underline"
                            >
                                Realizar examen {exam.id}
                            </Link>
                        </li>
                    ))}
                </ul>
            ),
            footerTitle:
                item.exams.length > 0 ? (
                    <div>
                        <div className="flex">
                            <CardTitle>Progreso:</CardTitle>
                            <h2 className="font-bold"> {item.progress} </h2>
                        </div>
                        <p> {item.justification}</p>
                        <Progress.Root
                            className="relative h-4 w-[300px] overflow-hidden rounded-full bg-gray-200"
                            value={item.progress}
                        >
                            <Progress.Indicator
                                className="h-full bg-blue-500 transition-transform duration-300"
                                style={{ transform: `translateX(-${100 - item.progress}%)` }}
                            />{" "}
                            {item.progress}%
                        </Progress.Root>
                    </div>
                ) : null,
            footerSubtitle: "",
            actions: [
                <div key="generate" className="flex justify-end mt-1 pointer-events-auto">
                    <Form method="post" onSubmit={handleSubmit}>
                        <input type="hidden" name="subject_id" value={item.subject_id} />
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="inline-flex items-center gap-2 rounded bg-primary text-white px-4 py-2 hover:bg-primary-dark transition-colors min-w-[180px]"
                        >
                            <AnimatePresence mode="wait" initial={false}>
                                {isSubmitting ? (
                                    <motion.span
                                        key="loading"
                                        className="flex items-center gap-2 text-gray-300"
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <Spinner size={16} className="text-gray-300" />
                                        Generando...
                                    </motion.span>
                                ) : (
                                    <motion.span
                                        key="idle"
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        Generar nuevo examen
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </Button>
                    </Form>
                </div>,
            ],
        };
    });

    return cards;
}*/
