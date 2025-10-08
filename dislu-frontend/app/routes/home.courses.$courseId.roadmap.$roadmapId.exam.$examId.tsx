import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { useActionData, useLoaderData } from "@remix-run/react";
import { Question_Type, Question, QuestionMultiple, QuestionTF, Answer, QuestionWritten } from "~/components/question-trueOrFalse";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import { fetchExamQuestions, submitExam } from "~/utils/exam.server";
import { Link, Form } from "@remix-run/react";
import { useEffect } from "react";
export default function Exam() {

    const { questions, examId, initialAnswers } =
        useLoaderData<{ questions: Question[], examId: string, initialAnswers: Record<number, string> }>()
    let index = 0;
    const [selectedIndex, setSelectedIndex] = useState(index);
    const selectedQuestion = questions[selectedIndex];
    const [answers, setAnswers] = useState<Record<number, string>>(initialAnswers);

    const handleAnswerChange = (question_number: number, answer: string) => {
        setAnswers((prev) => ({ ...prev, [question_number]: answer }));
    };

    const response = useActionData<typeof action>();
    useEffect(() => {
        if (!response) return;

        const msg = response?.message ?? response?.error;
        console.log(msg);
        if (msg) alert(msg);
    }
        , [response]);

    return (
        <div className="@container/main ">
            <div className="flex">
                {questions.map((question, id) => {
                    const found = Object.entries(answers).find(([key, value]) => Number(key) == question.number)

                    return (
                        <Button className={found ? "bg-green-500" : ""} key={question.id} onClick={() => {
                            setSelectedIndex(id);

                            console.log(questions);
                            console.log(Object.entries(answers).find(([key, value]) => Number(key) == question.number));
                        }} >
                            {id + 1}
                        </Button>
                    )

                }
                )}
            </div>
            <div>
                {selectedQuestion.question_type == 'MULTIPLE_CHOICE' && (
                    <QuestionMultiple
                        question={selectedQuestion}
                        selectedValue={answers[selectedQuestion.number]}
                        onChange={(val) => handleAnswerChange(selectedQuestion.number, val)}
                    />
                )}
                {selectedQuestion.question_type == 'TRUE_OR_FALSE' && (
                    <QuestionTF question={selectedQuestion}
                        selectedValue={answers[selectedQuestion.number]}
                        onChange={(val) => handleAnswerChange(selectedQuestion.number, val)}
                    />
                )}

                {selectedQuestion.question_type == 'WRITTEN' && (
                    <QuestionWritten question={selectedQuestion}
                        selectedValue={answers[selectedQuestion.number]}
                        onChange={(val) => handleAnswerChange(selectedQuestion.number, val)}
                    />
                )}
            </div>
            <div className="grid place-items-center">
                <Form method="post">
                    <input
                        type="hidden"
                        name="answers"
                        value={JSON.stringify({ answers_record: answers, questionsNumber: questions.length, exam_id: examId })}
                    />
                    <Button type="submit"> Enviar examen </Button>
                </Form>
                <Button asChild variant="secondary" className="flex-1 max-w-[160px]">
                    <Link to="..">Volver</Link>
                </Button>
            </div>
        </div>

    )

}

type Exam = {
    id: string,
    subject_name: string,
    questions: Question[]
}


export async function action({ request }: ActionFunctionArgs) {
    const formData = await request.formData();
    const raw = formData.get("answers");
    if (typeof raw !== "string") {
        throw new Error("Missing answers payload");
    }
    const { answers_record, questionsNumber, exam_id }:
        { answers_record: Record<number, string>, questionsNumber: number, exam_id: string } = JSON.parse(raw);
    console.log(answers_record);
    if (!answers_record) return (
        { error: "No se recibieron las respuestas" })
    const answer_object = Object.entries(answers_record)
    if (answer_object.length < questionsNumber)
        return ({ error: "Faltan preguntas por responder" })

    const answers: Answer[] = answer_object
        .map(([question_number, answer]) =>
            ({ number: Number(question_number), student_answer: answer }))
    console.log("Exam id" + exam_id);
    const response = await submitExam(request, JSON.stringify({ exam_id, answers }));
    return await response.json();
}


export async function loader({ request, params }: LoaderFunctionArgs) {
    const initialAnswers: Record<number, string> = {};
    if (params.examId) {
        const questions: Question[] = await (await fetchExamQuestions(request, params.examId)).json();
        console.log(questions);

        //TODO: Aca habria que darle una marca para saber que se realizo el examen mejor
        for (var question of questions) {
            if (question.devolution) {
                initialAnswers[question.number] = question.student_answer;
            }
        }
        return { questions: questions.sort((a, b) => a.number - b.number), examId: params.examId, initialAnswers };
    }
    const exam = {
        id: "1",
        subject_name: "Sumas",
        questions: [{
            number: "1",
            question: "Cuanto es 2 + 2",
            type: Question_Type.MULTIPLE_CHOICE,
            options: ["2", " 5", "7", "90"],
        },
        {
            number: "2",
            question: "Homero?",
            type: Question_Type.TRUE_OR_FALSE,
        }


        ]
    }


    return { exam }
}





