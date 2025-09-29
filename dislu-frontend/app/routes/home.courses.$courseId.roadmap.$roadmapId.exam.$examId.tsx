import { ActionFunctionArgs } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { Question_Type, Question, QuestionMultiple, QuestionTF } from "~/components/question-trueOrFalse";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import { fetchExamQuestions } from "~/utils/exam.server";
import { Link } from "@remix-run/react";
export default function Exam() {

    const { questions } = useLoaderData<{ questions: Question[] }>()
    let index = 0;
    const [selectedIndex, setSelectedIndex] = useState(index);
    const selectedQuestion = questions[selectedIndex];
    console.log(questions);
    const [answers, setAnswers] = useState<Record<string, string>>({});


    const handleAnswerChange = (questionId: string, answer: string) => {
        setAnswers((prev) => ({ ...prev, [questionId]: answer }));
    };
    return (
        <div className="@container/main ">
            <div>
                {questions.map((question, id) => (
                    <Button key={question.id} onClick={() => {
                        setSelectedIndex(id),
                            console.log(answers);
                    }
                    } >
                        {id + 1}
                    </Button>
                ))}
            </div>
            <div>
                {selectedQuestion.question_type == 'MULTIPLE_CHOICE' && (
                    <QuestionMultiple
                        question={selectedQuestion}
                        selectedValue={answers[selectedQuestion.id]}
                        onChange={(val) => handleAnswerChange(selectedQuestion.id, val)}
                    />
                )}
                {selectedQuestion.question_type == 'TRUE_OR_FALSE' && (
                    <QuestionTF question={selectedQuestion} />
                )}
            </div>
            <div className="grid place-items-center">

                <Button> Enviar examen </Button>
                <Link to=".." className="items-center hover:underline bg-blue-500">
                    Volver
                </Link>
            </div>
        </div>

    )

}

type Exam = {
    id: string,
    subject_name: string,
    questions: Question[]
}


export async function loader({ request, params }: ActionFunctionArgs) {
    //TODO: Fetch exam
    //
    //
    if (params.examId) {
        const questions: Question[] = await (await fetchExamQuestions(request, params.examId)).json();
        console.log("Preguntas \n" + questions[0].question);
        return { questions };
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





