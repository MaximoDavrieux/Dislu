import { Label } from "./ui/label";
import { RadioGroupItem, RadioGroup } from "./ui/radio-group";
import { Textarea } from "./ui/textarea";
import { useEffect, useState } from "react";
export function QuestionTF({ question,
    selectedValue,
    onChange,
}: {
    question: Question,
    selectedValue: string | undefined,
    onChange: (val: string) => void

}) {

    return (
        <div>
            <h1>{question.question}</h1>
            <RadioGroup
                value={selectedValue ? (selectedValue) : ""}
                onValueChange={onChange}
            >
                <div className="flex items-center gap-3">
                    <RadioGroupItem value="True" id={`${question.id}-True`} />
                    <Label htmlFor={`${question.id}-True`}>Verdadero</Label>
                </div>
                <div className="flex items-center gap-3">
                    <RadioGroupItem value="False" id={`${question.id}-False`} />
                    <Label htmlFor={`${question.id}-False`}>Falso</Label>
                </div>
            </RadioGroup>

            {question.devolution && (
                <div>
                    <p>Score {question.score} </p>
                    <p>Devolucion {question.devolution} </p>
                </div>
            )}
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
                        <RadioGroupItem value={(id + 1).toString()} id={`${question.id}-${id}`} />
                        <Label htmlFor={`${question.id}-${id}`}>{option}</Label>

                    </div>
                ))

                }

                {question.devolution && (
                    <div>
                        <p>Score {question.score} </p>
                        <p>Devolucion: {question.devolution} </p>
                    </div>
                )}
            </RadioGroup>
        </div>
    )
}

export function QuestionWritten(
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

    const [value, setValue] = useState(selectedValue ?? "");

    useEffect(() => {
        const timeout = setTimeout(() => {
            onChange(value);
        }, 500); // save after 500ms pause
        return () => clearTimeout(timeout);
    }, [value]);

    return (
        <div>
            <h1>{question.question}</h1>

            <Textarea placeholder="Ingresa tu respuesta"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="dark:text-black"
            />
            {question.devolution && (
                <div>
                    <p>Score {question.score} </p>
                    <p>Devolucion {question.devolution} </p>
                </div>
            )}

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
    correct_answer: number,
    student_answer: string
}

export type Answer = {
    number: number,
    student_answer: string
}
