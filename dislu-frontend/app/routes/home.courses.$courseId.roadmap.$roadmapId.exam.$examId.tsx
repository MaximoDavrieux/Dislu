import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { useActionData, useLoaderData, Form, Link } from "@remix-run/react";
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

export default function Exam() {
    const { questions, examId, initialAnswers } =
        useLoaderData<{
            questions: Question[];
            examId: string;
            initialAnswers: Record<number, string>;
        }>();

    const [selectedIndex, setSelectedIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<number, string>>(initialAnswers);

    // ref al contenedor DOM donde están los slides
    const slidesContainerRef = useRef<HTMLDivElement | null>(null);

    const selectedQuestion = questions[selectedIndex];

    const handleAnswerChange = (question_number: number, answer: string) => {
        setAnswers((prev) => ({ ...prev, [question_number]: answer }));
    };

    const response = useActionData<typeof action>();
    useEffect(() => {
        if (!response) return;
        const msg = response?.message ?? response?.error;
        if (msg) alert(msg);
    }, [response]);

    // Scroll al slide visible al actualizar selectedIndex
    useEffect(() => {
        const container = slidesContainerRef.current;
        if (!container) return;
        const slides = Array.from(container.children) as HTMLElement[];
        const slide = slides[selectedIndex];
        if (!slide) return;
        slide.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }, [selectedIndex]);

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

    return (
        <div className="@container/main space-y-6">
            {/* 🔹 Tabs de navegación */}
            <div className="flex justify-center">
                <Tabs
                    value={questions[selectedIndex]?.id ?? ""}
                    onValueChange={handleTabChange}
                    className="w-fit"
                >
                    <TabsList className="inline-flex flex-wrap items-center justify-center rounded-full bg-muted/30 p-1 gap-2 transition-all duration-200">
                        {questions.map((question, id) => {
                            const isAnswered = Boolean(answers[question.number]) && String(answers[question.number]).trim() !== "";
                            const isSelected = id === selectedIndex;

                            let tabClass = "";
                            if (isSelected) tabClass = "bg-primary text-primary-foreground shadow-sm scale-105";
                            else if (isAnswered) tabClass = "bg-green-500 text-white hover:bg-green-600 transition-colors";
                            else tabClass = "bg-muted/50 text-foreground hover:bg-muted transition-colors";

                            return (
                                <TabsTrigger
                                    key={question.id}
                                    value={question.id}
                                    onClick={() => setSelectedIndex(id)}
                                    className={`rounded-full px-4 py-1.5 text-sm font-medium flex items-center justify-center leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 transition-all duration-200 transform ${tabClass}`}
                                >
                                    {id + 1}
                                </TabsTrigger>
                            );
                        })}
                    </TabsList>
                </Tabs>
            </div>

            {/* 🔹 Contenedor de preguntas con Carousel */}
            <div className="relative w-full max-w-3xl mx-auto">
                {/* Flecha previa */}
                <button
                    onClick={handlePrevious}
                    aria-label="Pregunta anterior"
                    className="absolute left-[-3rem] top-1/2 -translate-y-1/2 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-muted text-foreground hover:bg-primary hover:text-primary-foreground transition-all shadow-md"
                    disabled={selectedIndex === 0}
                >
                    <ChevronLeft size={18} />
                </button>

                <Carousel className="w-full" opts={{ align: "start", loop: false }}>
                    <CarouselContent ref={slidesContainerRef as any} className="flex gap-4">
                        {questions.map((question) => (
                            <CarouselItem key={question.id} className="w-full max-w-3xl flex-shrink-0">
                                <div className="p-4 min-h-[160px]">
                                    {question.question_type === "MULTIPLE_CHOICE" && (
                                        <QuestionMultiple
                                            question={question}
                                            selectedValue={answers[question.number]}
                                            onChange={(val) => handleAnswerChange(question.number, val)}
                                        />
                                    )}
                                    {question.question_type === "TRUE_OR_FALSE" && (
                                        <QuestionTF
                                            question={question}
                                            selectedValue={answers[question.number]}
                                            onChange={(val) => handleAnswerChange(question.number, val)}
                                        />
                                    )}
                                    {question.question_type === "WRITTEN" && (
                                        <QuestionWritten
                                            question={question}
                                            selectedValue={answers[question.number]}
                                            onChange={(val) => handleAnswerChange(question.number, val)}
                                        />
                                    )}
                                </div>
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                </Carousel>

                {/* Flecha siguiente */}
                <button
                    onClick={handleNext}
                    aria-label="Siguiente pregunta"
                    className="absolute right-[-3rem] top-1/2 -translate-y-1/2 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-muted text-foreground hover:bg-primary hover:text-primary-foreground transition-all shadow-md"
                    disabled={selectedIndex >= questions.length - 1}
                >
                    <ChevronRight size={18} />
                </button>
            </div>

            {/* 🔹 Controles */}
            <div className="grid place-items-center gap-2">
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
                    <Button type="submit" className="w-full max-w-[160px]">
                        Enviar examen
                    </Button>
                </Form>

                <Button asChild variant="secondary" className="w-full max-w-[160px]">
                    <Link to="..">Volver</Link>
                </Button>
            </div>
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

    const { answers_record, questionsNumber, exam_id }: { answers_record: Record<number, string>; questionsNumber: number; exam_id: string } = JSON.parse(raw);

    if (!answers_record) return { error: "No se recibieron las respuestas" };

    const answer_object = Object.entries(answers_record);
    if (answer_object.length < questionsNumber) return { error: "Faltan preguntas por responder" };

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
        const questions: Question[] = await (await fetchExamQuestions(request, params.examId)).json();

        for (const question of questions) {
            if (question.devolution) initialAnswers[question.number] = question.student_answer;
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
