import { ActionFunctionArgs } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { Question_Type, Question, QuestionMultiple, QuestionTF } from "~/components/question-trueOrFalse";
import { useState } from "react";
import { Button } from "~/components/ui/button";
export default function Exam() {

    const { exam } = useLoaderData<{ exam: Exam }>()
    const [selectedIndex, setSelectedIndex] = useState(0);
    const selectedQuestion = exam.questions[selectedIndex];
    console.log(exam);
    return (
        <div className="@container/main ">
            <h1>{exam.subject_name}</h1>

            <div>
                {exam.questions.map((question, id) => (
                    <Button key={question.id} onClick={() => setSelectedIndex(id)} >
                        {id + 1}
                    </Button>
                ))}
            </div>
            <div>
                {selectedQuestion.type === Question_Type.MULTIPLE_CHOICE && (
                    <QuestionMultiple question={selectedQuestion} />
                )}
                {selectedQuestion.type === Question_Type.TRUE_OR_FALSE && (
                    <QuestionTF question={selectedQuestion} />
                )}
            </div>
        </div>
    )

}

type Exam = {
    id: string,
    subject_name: string,
    questions: Question[]
}


export async function loader({ request }: ActionFunctionArgs) {
    //TODO: Fetch exam
    //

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





