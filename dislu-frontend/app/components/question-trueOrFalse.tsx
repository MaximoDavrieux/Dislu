import { Label } from "./ui/label";
import { RadioGroupItem, RadioGroup } from "./ui/radio-group";
export function QuestionTF({ question }: { question: Question }) {

    return (
        <div>
            <h1>{question.question}</h1>
            <RadioGroup defaultValue={TF_Answer.TRUE.toString()}>
                <div className="flex items-center gap-3">
                    <RadioGroupItem value="True" id="True" />
                    <Label htmlFor="True">Verdadero</Label>
                </div>
                <div className="flex items-center gap-3">
                    <RadioGroupItem value="False" id="False" />
                    <Label htmlFor="False">Falso</Label>
                </div>
            </RadioGroup>
        </div>
    )
}
export function QuestionMultiple(
    { question,
        selectedValue,
        onChange,
    }:
        {
            question: Question,
            selectedValue: string | undefined,
            onChange: (val: string) => void
        },
) {
    return (
        <div>
            <h1>{question.question}</h1>
            <RadioGroup value={selectedValue ? (selectedValue) : ""} onValueChange={onChange}>
                {question.options?.map((option, id) => (

                    <div key={id} className="flex items-center gap-3">
                        <RadioGroupItem value={id.toString()} id={`${question.id}-${id}`} />
                        <Label htmlFor={`${question.id}-${id}`}>{option}</Label>

                    </div>
                ))

                }

                <p>Respuesta correcta {question.correct_answer} </p>
                <p>Score {question.score} </p>
                <p>Devolucion {question.devolution} </p>
            </RadioGroup>
        </div>
    )
}

enum TF_Answer {
    TRUE,
    FALSE
}
export enum Question_Type {
    MULTIPLE_CHOICE,
    WRITTEN,
    TRUE_OR_FALSE
}
export type Question = {
    id: string,
    number: number,
    question: string,
    question_type: string,
    options: string[],
    score: number,
    devolution: string,
    correct_answer: string,
}

export type Answer = {
    number: number,
    student_answer: string
}
