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
export function QuestionMultiple({ question }: { question: Question }) {

    return (
        <div>
            <h1>{question.question}</h1>
            <RadioGroup defaultValue="">
                {question.options?.map((option, id) => (

                    <div className="flex items-center gap-3">
                        <RadioGroupItem value={id.toString()} id={id.toString()} />
                        <Label htmlFor={id.toString()}>{option}</Label>
                    </div>
                ))
                }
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
    type: Question_Type,
    question: string,
    options: string[]
}


