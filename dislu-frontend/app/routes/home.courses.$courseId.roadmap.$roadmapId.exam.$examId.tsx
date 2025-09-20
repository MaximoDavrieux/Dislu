import { ActionFunctionArgs } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { Question_Type, Question, QuestionMultiple, QuestionTF } from "~/components/question-trueOrFalse";

export default function Exam() {

    const { exam } = useLoaderData<{ exam: Exam }>()
    console.log(exam);
    return (
        <div className="@container/main ">
            <h1>{exam.subject_name}</h1>
            {exam.questions.map((question, id) => (
                <div>
                    {question.type === Question_Type.MULTIPLE_CHOICE && (
                        <QuestionMultiple question={question} />
                    )}
                    {question.type === Question_Type.TRUE_OR_FALSE && (
                        <QuestionTF question={question} />
                    )}
                </div>
            )
            )
            }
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
            correct_answer: 0
        }

        ]
    }
    return { exam }
}





