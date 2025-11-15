import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import {
    useActionData,
    useLoaderData,
    Form,
    Link,
    useNavigation,
    useNavigate, useRouteLoaderData,
} from "@remix-run/react";
import {
    Question,
    QuestionMultiple,
    QuestionTF,
    QuestionWritten,
    Answer,
} from "~/components/question-trueOrFalse";
import { useState, useEffect, useRef } from "react";
import { Button } from "~/components/ui/button";
import { fetchExamQuestions, submitExam } from "~/utils/exam.server";
import { Tabs, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { Carousel, CarouselContent, CarouselItem } from "~/components/ui/carousel";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Spinner } from "~/components/ui/spinner";

import { motion, AnimatePresence } from "framer-motion";
import {
    Dialog,
    DialogDescription,
    DialogTitle,
    Portal,
} from "@radix-ui/react-dialog";
import { DialogHeader } from "~/components/ui/dialog";
import ChatPage from "~/components/chatbot";
import type { RoadmapTableData } from "~/routes/home.courses.$courseId";
import { createPortal } from "react-dom";

/* =========================================================================
   🚀 Componente Corrección
   =======================================================================*/
const CorrectionFeedback = ({ question }: { question: Question }) => {
    if (!question.devolution) return null;

    const variantClass =
        question.score === 0.5
            ? "bg-yellow-100 border-yellow-500 dark:bg-yellow-900/30 dark:border-yellow-600"
            : question.score === 1
                ? "bg-green-100 border-green-500 dark:bg-green-900/30 dark:border-green-600"
                : "bg-red-100 border-red-500 dark:bg-red-900/30 dark:border-red-600";

    return (
        <div className={`mt-4 p-4 rounded-lg border-l-4 shadow-sm ${variantClass}`}>
            <div className="flex items-center justify-between font-bold text-base mb-2 pb-1 border-b border-current/30">
                <span
                    className={
                        question.score === 0.5
                            ? "text-yellow-700 dark:text-yellow-400"
                            : question.score === 1
                                ? "text-green-700 dark:text-green-400"
                                : "text-red-700 dark:text-red-400"
                    }
                >
                    Corrección
                </span>
            </div>

            <div className="text-sm space-y-2">
                <span className="font-semibold text-foreground/80">
                    Puntaje: {question.score}
                </span>

                {question.devolution && (
                    <div className="pt-2 border-t border-current/20">
                        <p className="font-semibold text-foreground/80">
                            Justificación:
                        </p>
                        <p className="italic text-foreground/70">
                            {question.devolution}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

/* =========================================================================
   🚀 EXAM COMPONENT
   =======================================================================*/
export default function Exam() {
    const { questions, examId, initialAnswers } = useLoaderData<{
        questions: Question[];
        examId: string;
        initialAnswers: Record<number, string>;
    }>();
    const data = useRouteLoaderData<{ roadmapData: RoadmapTableData }>(
        "routes/home.courses.$courseId.roadmap.$roadmapId"
    );
    const { roadmapData } = data as any;
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<number, string>>(initialAnswers);
    const slidesContainerRef = useRef<HTMLDivElement | null>(null);
    const navigation = useNavigation();
    const isLoading =
        navigation.state === "loading" || navigation.state === "submitting";

    const response = useActionData<typeof action>();
    const [showDialog, setShowDialog] = useState(false);
    const [dialogInfo, setDialogInfo] = useState<{
        title: string;
        message: string;
        variant: "success" | "error";
    } | null>(null);

    const isExamGraded = questions.every((q) => q.devolution);

    const handleAnswerChange = (
        question_number: number,
        answer: string,
        type: string
    ) => {
        setAnswers((prev) => ({ ...prev, [question_number]: answer }));

        if (type !== "WRITTEN") {
            setTimeout(() => {
                if (selectedIndex < questions.length - 1) {
                    setSelectedIndex((i) => i + 1);
                }
            }, 200);
        }
    };

    useEffect(() => {
        const preventArrows = (e: KeyboardEvent) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault();
                e.stopPropagation();
            }
        };

        window.addEventListener("keydown", preventArrows, { capture: true });

        return () => {
            window.removeEventListener("keydown", preventArrows, { capture: true });
        };
    }, []);

    useEffect(() => {
        if (!response) return;

        const message = response?.message ?? response?.error;
        if (!message) return;

        setDialogInfo({
            title: response?.message ? "Examen enviado" : "Error",
            message,
            variant: response?.message ? "success" : "error",
        });

        setShowDialog(true);
    }, [response]);

    /* ---------------------------------------------------------------------
       Scroll del carrusel al cambiar selectedIndex
       ---------------------------------------------------------------------*/
    useEffect(() => {
        const container = slidesContainerRef.current;
        if (!container) return;

        const slides = Array.from(container.children) as HTMLElement[];
        const slide = slides[selectedIndex];

        if (!slide) return;

        slide.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
            inline: "center",
        });
    }, [selectedIndex]);

    /* ---------------------------------------------------------------------
       Tabs
       ---------------------------------------------------------------------*/
    const handleTabChange = (val: string) => {
        const idx = questions.findIndex((q) => q.id === val);
        if (idx !== -1) setSelectedIndex(idx);
    };

    const handleNext = () => {
        if (selectedIndex < questions.length - 1) {
            setSelectedIndex((i) => i + 1);
        }
    };
    const handlePrevious = () => {
        if (selectedIndex > 0) {
            setSelectedIndex((i) => i - 1);
        }
    };

    /* =========================================================================
       RENDER
       =========================================================================*/
    return (
        <>
            <div className="@container/main py-6">
                {/* ===============================================================
                Tabs
            ===============================================================*/}
                <div className="flex justify-center">
                    <Tabs
                        value={questions[selectedIndex]?.id ?? ""}
                        onValueChange={handleTabChange}
                        className="w-fit h-auto"
                    >
                        <TabsList className="h-auto inline-flex flex-wrap gap-2 p-1 bg-muted/30 rounded-full">
                            {questions.map((question, id) => {
                                const isAnswered = Boolean(answers[question.number]);
                                const isSelected = id === selectedIndex;

                                let tabClass = "";

                                if (isAnswered && isSelected)
                                    tabClass = `${question.score === 0.5
                                        ? 'bg-yellow-500 dark:bg-yellow-600 hover:bg-yellow-600'
                                        : (question.score === 1 ? 'bg-green-500 hover:bg-green-600 dark:bg-green-600' : (question.score === 0 ? 'bg-red-500 hover:bg-red-600 dark:bg-red-600' : 'bg-blue-500 hover:bg-blue-600 dark:bg-blue-600'))}
                            font-extrabold !text-white transition-colors scale-125 border border-white border-2`;
                                else if (isAnswered)
                                    tabClass = `${question.score === 0.5
                                        ? 'bg-yellow-500 dark:bg-yellow-600 hover:bg-yellow-600'
                                        : (question.score === 1 ? 'bg-green-500 hover:bg-green-600 dark:bg-green-600' : (question.score === 0 ? 'bg-red-500 hover:bg-red-600 dark:bg-red-600' : 'bg-blue-500 hover:bg-blue-600 dark:bg-blue-600'))}
                            text-white transition-colors`;
                                else if (isSelected)
                                    tabClass = "font-extrabold bg-primary text-primary-foreground shadow-sm scale-125";
                                // 🔑 Colores solo basados en respondido o seleccionado
                                else
                                    tabClass =
                                        "bg-muted/50 text-foreground hover:bg-muted transition-colors";

                                return (
                                    <TabsTrigger
                                        key={question.id}
                                        value={question.id}
                                        onClick={() => setSelectedIndex(id)}
                                        className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${tabClass}`}
                                    >
                                        {id + 1}
                                    </TabsTrigger>
                                );
                            })}
                        </TabsList>
                    </Tabs>
                </div>

                {/* ===============================================================
                Carrusel
            ===============================================================*/}
                <div className="relative w-full max-w-3xl mx-auto">
                    {/* 🔥 Fix 3: Ocultar flecha izquierda */}
                    {selectedIndex > 0 && (
                        <button
                            onClick={handlePrevious}
                            aria-label="Pregunta anterior"
                            className="
            absolute left-[-3rem] top-1/2 -translate-y-1/2
            z-20 flex items-center justify-center
            h-10 w-10 rounded-full bg-muted text-foreground
            hover:bg-primary hover:text-primary-foreground
            transition-all shadow-md
        "
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </button>
                    )}

                    <Carousel className="w-full" opts={{ align: "start", loop: false }}>
                        <CarouselContent
                            ref={slidesContainerRef as any}
                            className="flex gap-4"
                        >
                            {questions.map((question) => (
                                <CarouselItem
                                    key={question.id}
                                    className="w-full max-w-3xl flex-shrink-0"
                                >
                                    <div className="p-4 min-h-[160px]">
                                        {question.question_type === "MULTIPLE_CHOICE" && (
                                            <QuestionMultiple
                                                question={question}
                                                selectedValue={answers[question.number]}
                                                onChange={(val) =>
                                                    handleAnswerChange(question.number, val)
                                                }
                                                disabled={isExamGraded}
                                            />
                                        )}
                                        {question.question_type === "TRUE_OR_FALSE" && (
                                            <QuestionTF
                                                question={question}
                                                selectedValue={answers[question.number]}
                                                onChange={(val) =>
                                                    handleAnswerChange(question.number, val)
                                                }
                                                disabled={isExamGraded}
                                            />
                                        )}
                                        {question.question_type === "WRITTEN" && (
                                            <QuestionWritten
                                                question={question}
                                                selectedValue={answers[question.number]}
                                                onChange={(val) =>
                                                    handleAnswerChange(question.number, val, "WRITTEN")
                                                }
                                                disabled={isExamGraded}
                                            />
                                        )}

                                        {isExamGraded && (
                                            <CorrectionFeedback question={question} />
                                        )}
                                    </div>
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                    </Carousel>

                    {/* 🔥 Fix 3: Ocultar flecha derecha */}
                    {selectedIndex < questions.length - 1 && (
                        <button
                            onClick={handleNext}
                            aria-label="Siguiente pregunta"
                            className="
            absolute right-[-3rem] top-1/2 -translate-y-1/2
            z-20 flex items-center justify-center
            h-10 w-10 rounded-full bg-muted text-foreground
            hover:bg-primary hover:text-primary-foreground
            transition-all shadow-md
        "
                        >
                            <ChevronRight className="h-5 w-5" />
                        </button>
                    )}
                </div>

                {/* ===============================================================
                Botón Enviar
            ===============================================================*/}
                <div className="flex justify-end w-full max-w-3xl mx-auto mt-4">
                    {!isExamGraded ? (
                        <Form method="post">
                            <input
                                type="hidden"
                                name="answers"
                                value={JSON.stringify({
                                    answers_record: answers,
                                    questionsNumber: questions.length,
                                    exam_id: examId,
                                })}
                            />
                            <Button
                                type="submit"
                                className="text-base px-5 py-3 rounded flex items-center gap-2"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <>
                                        <Spinner variant="circle-filled" size={20} />
                                        Enviando...
                                    </>
                                ) : (
                                    "Enviar examen"
                                )}
                            </Button>
                        </Form>
                    ) : (
                        <Button asChild className="px-5">
                            <Link to="..">Volver al curso</Link>
                        </Button>
                    )}

                </div>

                <AnimatePresence>
                    {isLoading && (
                        <motion.div
                            key="overlay"
                            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <motion.div
                                className="flex flex-col items-center gap-4"
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.9, opacity: 0 }}
                                transition={{ duration: 0.25 }}
                            >
                                <Spinner
                                    variant="circle-filled"
                                    size={48}
                                    className="text-white"
                                />
                                <p className="text-white font-semibold">
                                    {navigation.state === "submitting"
                                        ? "Corrigiendo Examen..."
                                        : "Cargando..."}
                                </p>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Overlay animado global (Modal de respuesta) */}
                <AnimatePresence>
                    {showDialog &&
                        createPortal(
                            <motion.div
                                key="dialog-overlay"
                                className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.3 }}
                                onClick={() => setShowDialog(false)}
                            >
                                <motion.div
                                    key="dialog-content"
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.9, opacity: 0 }}
                                    transition={{ duration: 0.25 }}
                                    className="relative bg-[hsl(var(--card))] dark:bg-neutral-900 text-[hsl(var(--card-foreground))] rounded-2xl shadow-xl p-6 w-full max-w-sm text-center border border-[hsl(var(--border))]"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <h2
                                        className={`text-xl font-semibold mb-2 ${dialogInfo?.variant === "success"
                                            ? "text-green-600"
                                            : "text-red-600"
                                            }`}
                                    >
                                        {dialogInfo?.title}
                                    </h2>
                                    <p className="text-base">{dialogInfo?.message}</p>
                                </motion.div>
                            </motion.div>,
                            document.body
                        )}
                </AnimatePresence>

                {/* Modal con mismo estilo del Roadmap */}
                {/* 🔹 Modal de confirmación */}
                <Dialog open={showDialog} onOpenChange={setShowDialog}>
                    <Portal>
                        <AnimatePresence>
                            {showDialog && (
                                <motion.div
                                    key="overlay"
                                    className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    onClick={() => setShowDialog(false)} // cerrar al click fuera
                                >
                                    <motion.div
                                        className="max-w-sm w-full rounded-2xl bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))] p-6 shadow-xl"
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        transition={{ duration: 0.25, ease: "easeOut" }}
                                        onClick={(e) => e.stopPropagation()} // evitar cerrar al click dentro
                                    >
                                        <DialogHeader>
                                            <DialogTitle
                                                className={
                                                    dialogInfo?.variant === "success"
                                                        ? "text-green-600"
                                                        : "text-blue-600"
                                                }
                                            >
                                                {dialogInfo?.variant === "success" ? dialogInfo?.title : '¡Lo estas haciendo genial!'}
                                            </DialogTitle>
                                            <DialogDescription className="text-base mt-2">
                                                {dialogInfo?.message}
                                            </DialogDescription>
                                        </DialogHeader>
                                    </motion.div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </Portal>
                </Dialog>



            </div>

            < ChatPage roadmapId={roadmapData.id} />
        </>
    );
}

/* =========================================================================
   🔥 SERVER
   =========================================================================*/
export async function action({ request }: ActionFunctionArgs) {
    const formData = await request.formData();
    const raw = formData.get("answers");
    if (typeof raw !== "string") throw new Error("Missing answers payload");

    const {
        answers_record,
        questionsNumber,
        exam_id,
    }: {
        answers_record: Record<number, string>;
        questionsNumber: number;
        exam_id: string;
    } = JSON.parse(raw);

    if (!answers_record)
        return { error: "No se recibieron las respuestas" };

    const answer_object = Object.entries(answers_record);
    if (answer_object.length < questionsNumber)
        return {
            error:
                "Asegurate de responder todas las preguntas para una práctica completa",
        };

    const answers: Answer[] = answer_object.map(
        ([question_number, answer]) => ({
            number: Number(question_number),
            student_answer: answer,
        })
    );

    const response = await submitExam(
        request,
        JSON.stringify({ exam_id, answers })
    );

    return await response.json();
}

export async function loader({ request, params }: LoaderFunctionArgs) {
    const initialAnswers: Record<number, string> = {};

    if (params.examId) {
        const questions: Question[] = await (
            await fetchExamQuestions(request, params.examId)
        ).json();

        for (const question of questions) {
            if (question.devolution)
                initialAnswers[question.number] = question.student_answer;
        }

        return {
            questions: questions.sort((a, b) => a.number - b.number),
            examId: params.examId,
            initialAnswers,
        };
    }

    return {
        exam: {
            id: "1",
            subject_name: "Sumas",
            questions: [
                {
                    id: "1",
                    number: 1,
                    question: "Cuánto es 2 + 2",
                    question_type: "MULTIPLE_CHOICE",
                    options: ["2", "5", "7", "90"],
                },
                {
                    id: "2",
                    number: 2,
                    question: "Homero?",
                    question_type: "TRUE_OR_FALSE",
                },
            ],
        },
    };
}
