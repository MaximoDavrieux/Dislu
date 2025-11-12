import { ActionFunctionArgs, LoaderFunctionArgs, redirect } from "@remix-run/node";
import {
    useActionData,
    useLoaderData,
    Form,
    Link,
    useNavigation,
    useNavigate,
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
import { ChevronLeft, ChevronRight, CheckCircle, XCircle } from "lucide-react";
import { Spinner } from "~/components/ui/spinner";
import { motion, AnimatePresence } from "framer-motion";
import {Dialog, DialogDescription, DialogTitle, Portal} from "@radix-ui/react-dialog";
import {createPortal} from "react-dom";
import {DialogHeader} from "~/components/ui/dialog";

// =========================================================================
// Tipado extendido para el frontend
// =========================================================================
interface QuestionType extends Question {
    student_answer?: string;
    correct_answer?: string;
    // Asumo que tu QuestionType original tiene 'score'
    score?: number | null;
    max_score?: number | null; // Asumo que también existe max_score
}

// =========================================================================
// 🚀 MODIFICADO: Componente para mostrar la corrección destacada
// =========================================================================
const CorrectionFeedback = ({ question }: { question: QuestionType }) => {
    // Si no hay devolución, no mostramos nada.
    if (!question.devolution) return null;

    const hasCorrectAnswer = Boolean(question.correct_answer);
    const isCorrect = hasCorrectAnswer && question.correct_answer === question.student_answer;

    // Si hay score, lo mostramos. Si no, mostramos la etiqueta de Revisión.
    const showScore = typeof question.score === 'number';
    const variantClass = hasCorrectAnswer
        ? (isCorrect ? 'bg-green-100 border-green-500 dark:bg-green-900/30 dark:border-green-600' : 'bg-red-100 border-red-500 dark:bg-red-900/30 dark:border-red-600')
        : 'bg-blue-100 border-blue-500 dark:bg-blue-900/30 dark:border-blue-600';

    return (
        <div className={`mt-4 p-4 rounded-lg border-l-4 shadow-sm ${variantClass}`}>
            <div className="flex items-center justify-between font-bold text-base mb-2 pb-1 border-b border-current/30">
                <span className={hasCorrectAnswer ? (isCorrect ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400') : 'text-blue-700 dark:text-blue-400'}>
                    {showScore ? 'Corrección' : 'Revisión del Profesor'}
                </span>

            </div>

            <div className="text-sm space-y-2">
                <span className="font-semibold text-foreground/80">
                        Puntaje: {question.score}
                    </span>

                {/* Mostrar la devolución/explicación del profesor */}
                {question.devolution && (
                    <div className="pt-2 border-t border-current/20">
                        <p className="font-semibold text-foreground/80">Comentario del Profesor:</p>
                        <p className="italic text-foreground/70">{question.devolution}</p>
                    </div>
                )}
            </div>
        </div>
    );
};
// =========================================================================

export default function Exam() {
    const { questions, examId, initialAnswers } =
        useLoaderData<{
            questions: QuestionType[];
            examId: string;
            initialAnswers: Record<number, string>;
        }>();

    const [selectedIndex, setSelectedIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<number, string>>(initialAnswers);
    const slidesContainerRef = useRef<HTMLDivElement | null>(null);
    const navigate = useNavigate();

    const selectedQuestion = questions[selectedIndex];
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

    // 🔑 Determinar si el examen ya fue enviado y corregido
    const isExamGraded = questions.every(q => q.devolution);

    // Mostrar modal cuando haya respuesta del servidor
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

        // 🛑 Mantiene al usuario en la pantalla de corrección
        if (response?.message) {
            const timer = setTimeout(() => {
                setShowDialog(false);
            }, 2500);
            return () => clearTimeout(timer);
        }
    }, [response, navigate]);

    // Scroll al slide visible al actualizar selectedIndex
    useEffect(() => {
        const container = slidesContainerRef.current;
        if (!container) return;
        const slides = Array.from(container.children) as HTMLElement[];
        const slide = slides[selectedIndex];
        if (!slide) return;
        slide.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }, [selectedIndex]);

    const handleAnswerChange = (question_number: number, answer: string) => {
        // Deshabilitar cambios si ya está corregido
        if (isExamGraded) return;
        setAnswers((prev) => ({ ...prev, [question_number]: answer }));
    };

    const handleTabChange = (val: string) => {
        const idx = questions.findIndex((q) => q.id === val);
        if (idx !== -1) setSelectedIndex(idx);
    };

    const handleNext = () => {
        if (selectedIndex < questions.length - 1) setSelectedIndex((s) => s + 1);
    };
    const handlePrevious = () => {
        if (selectedIndex > 0) setSelectedIndex((s) => s - 1);
    };

    // 🔑 FUNCIÓN CLAVE: Limpiar la pregunta de datos de corrección si ya está calificado.
    const getQuestionProps = (q: QuestionType) => {
        if (!isExamGraded) {
            return q;
        }
        // Si ya está calificado, limpiamos props que causan el doble renderizado de score/devolución.
        // Mantenemos solo la pregunta base y la respuesta del estudiante.
        const { devolution, score, correct_answer, ...cleanQuestion } = q;
        return cleanQuestion as Question;
    }


    return (
        <div className="@container/main space-y-6">

            {/* Tabs de navegación */}
            <div className="flex justify-center">
                <Tabs
                    value={questions[selectedIndex]?.id ?? ""}
                    onValueChange={handleTabChange}
                    className="w-fit"
                >
                    <TabsList className="inline-flex flex-wrap items-center justify-center rounded-full bg-muted/30 p-1 gap-2">
                        {questions.map((question, id) => {
                            const isAnswered =
                                Boolean(answers[question.number]) &&
                                String(answers[question.number]).trim() !== "";
                            const isSelected = id === selectedIndex;

                            let tabClass = "";
                            if (isSelected)
                                tabClass = "bg-primary text-primary-foreground shadow-sm scale-105";
                            // 🔑 Colores solo basados en respondido o seleccionado
                            else if (isAnswered)
                                tabClass =
                                    "bg-green-500 text-white hover:bg-green-600 transition-colors";
                            else
                                tabClass =
                                    "bg-muted/50 text-foreground hover:bg-muted transition-colors";

                            return (
                                <TabsTrigger
                                    key={question.id}
                                    value={question.id}
                                    onClick={() => setSelectedIndex(id)}
                                    className={`rounded-full px-4 py-1.5 text-sm font-medium flex items-center justify-center transition-all duration-200 ${tabClass}`}
                                >
                                    {id + 1}
                                </TabsTrigger>
                            );
                        })}
                    </TabsList>
                </Tabs>
            </div>

            {/* Contenedor de preguntas con Carousel */}
            <div className="relative w-full max-w-3xl mx-auto">
                <button
                    onClick={handlePrevious}
                    aria-label="Pregunta anterior"
                    className="absolute left-[-3rem] top-1/2 -translate-y-1/2 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-muted text-foreground hover:bg-primary hover:text-primary-foreground transition-all shadow-md disabled:opacity-50"
                    disabled={selectedIndex === 0}
                >
                    <ChevronLeft size={18} />
                </button>

                <Carousel className="w-full" opts={{ align: "start", loop: false }}>
                    <CarouselContent ref={slidesContainerRef as any} className="flex gap-4">
                        {questions.map((question) => {
                            // 🔑 Usamos la pregunta limpia para el componente base
                            const displayQuestion = getQuestionProps(question);

                            return (
                                <CarouselItem
                                    key={question.id}
                                    className="w-full max-w-3xl flex-shrink-0"
                                >
                                    <div className="p-4 min-h-[160px]">
                                        {question.question_type === "MULTIPLE_CHOICE" && (
                                            <QuestionMultiple
                                                question={displayQuestion} // Pasamos la pregunta limpia
                                                selectedValue={answers[question.number]}
                                                onChange={(val) =>
                                                    handleAnswerChange(question.number, val)
                                                }
                                                disabled={isExamGraded}
                                            />
                                        )}
                                        {question.question_type === "TRUE_OR_FALSE" && (
                                            <QuestionTF
                                                question={displayQuestion} // Pasamos la pregunta limpia
                                                selectedValue={answers[question.number]}
                                                onChange={(val) =>
                                                    handleAnswerChange(question.number, val)
                                                }
                                                disabled={isExamGraded}
                                            />
                                        )}
                                        {question.question_type === "WRITTEN" && (
                                            <QuestionWritten
                                                question={displayQuestion} // Pasamos la pregunta limpia
                                                selectedValue={answers[question.number]}
                                                onChange={(val) =>
                                                    handleAnswerChange(question.number, val)
                                                }
                                                disabled={isExamGraded}
                                            />
                                        )}
                                        {/* Mostramos la Devolución/Corrección en un componente separado y estilizado */}
                                        {isExamGraded && (
                                            <CorrectionFeedback question={question} />
                                        )}
                                    </div>
                                </CarouselItem>
                            );
                        })}
                    </CarouselContent>
                </Carousel>

                <button
                    onClick={handleNext}
                    aria-label="Siguiente pregunta"
                    className="absolute right-[-3rem] top-1/2 -translate-y-1/2 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-muted text-foreground hover:bg-primary hover:text-primary-foreground transition-all shadow-md disabled:opacity-50"
                    disabled={selectedIndex >= questions.length - 1}
                >
                    <ChevronRight size={18} />
                </button>
            </div>

            {/* Botón de envío debajo del carrusel */}
            <div className="flex justify-end w-full max-w-3xl mx-auto pt-6">

                {/* Ocultar si el examen ya está corregido */}
                {!isExamGraded ? (
                    <Form method="post" className="ml-auto">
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
                            className="text-base px-5 py-3 rounded flex items-center justify-center gap-2"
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
                    <Button
                        asChild
                        variant="outline"
                        className="text-base px-5 py-3 rounded flex items-center justify-center gap-2 ml-auto"
                    >
                        <Link to="..">Volver al curso</Link>
                    </Button>
                )}
            </div>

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
                                    className={`text-xl font-semibold mb-2 ${
                                        dialogInfo?.variant === "success"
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
        </div>
    );
}

/* ============================
   🔹 SERVER FUNCTIONS
============================ */
type Exam = {
    id: string;
    subject_name: string;
    questions: Question[];
};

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

    if (!answers_record) return { error: "No se recibieron las respuestas" };

    const answer_object = Object.entries(answers_record);
    if (answer_object.length < questionsNumber)
        return { error: "Faltan preguntas por responder" };

    const answers: Answer[] = answer_object.map(([question_number, answer]) => ({
        number: Number(question_number),
        student_answer: answer,
    }));

    const response = await submitExam(request, JSON.stringify({ exam_id, answers }));
    return await response.json();
}

export async function loader({ request, params }: LoaderFunctionArgs) {
    const initialAnswers: Record<number, string> = {};
    if (params.examId) {
        const questions: QuestionType[] = await (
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

    const exam = {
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
    };

    return { exam };
}