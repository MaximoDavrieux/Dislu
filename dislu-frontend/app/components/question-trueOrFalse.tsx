import { Label } from "./ui/label";
import { RadioGroupItem, RadioGroup } from "./ui/radio-group";
import { Textarea } from "./ui/textarea";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

export function QuestionTF({
    question,
    selectedValue,
    onChange,
    disabled,
}: {
    question: Question;
    selectedValue: string | undefined;
    onChange: (val: string) => void;
    disabled: boolean;
}) {
    return (
        <div className="space-y-3">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl">{question.question}</CardTitle>
                </CardHeader>
                <CardContent>
                    <RadioGroup
                        value={selectedValue ?? ""}
                        onValueChange={onChange}
                        className="space-y-2"
                        disabled={disabled}
                    >
                        <div className="flex items-center gap-3">
                            <RadioGroupItem
                                value="True"
                                id={`${question.id}-True`}
                                className="
              border border-gray-400 dark:border-gray-500
              text-primary-light dark:text-primary-dark
              data-[state=checked]:bg-primary-light dark:data-[state=checked]:bg-primary-dark
              hover:border-primary-light dark:hover:border-primary-dark
              focus:ring-2 focus:ring-primary-light dark:focus:ring-primary-dark
              transition-colors duration-200
            "
                            />
                            <Label
                                htmlFor={`${question.id}-True`}
                                className="text-text-light dark:text-text-dark"
                            >
                                Verdadero
                            </Label>
                        </div>
                        <div className="flex items-center gap-3">
                            <RadioGroupItem
                                value="False"
                                id={`${question.id}-False`}
                                className="
              border border-gray-400 dark:border-gray-500
              text-primary-light dark:text-primary-dark
              data-[state=checked]:bg-primary-light dark:data-[state=checked]:bg-primary-dark
              hover:border-primary-light dark:hover:border-primary-dark
              focus:ring-2 focus:ring-primary-light dark:focus:ring-primary-dark
              transition-colors duration-200
            "
                            />
                            <Label
                                htmlFor={`${question.id}-False`}
                                className="text-text-light dark:text-text-dark"
                            >
                                Falso
                            </Label>
                        </div>
                    </RadioGroup>
                </CardContent>
            </Card>
        </div>
    );
}

export function QuestionMultiple({
    question,
    selectedValue,
    onChange,
    disabled,
}: {
    question: Question;
    selectedValue: string | undefined;
    onChange: (val: string) => void;
    disabled: boolean;
}) {
    return (


        <div className="@container/main flex flex-1 flex-col gap-2">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl">{question.question}</CardTitle>
                </CardHeader>
                <CardContent>
                    <RadioGroup
                        value={selectedValue ?? ""}
                        onValueChange={onChange}
                        className="space-y-2"
                    >
                        {question.options?.map((option, id) => (
                            <div key={id} className="flex items-center gap-3">
                                <RadioGroupItem
                                    value={(id + 1).toString()}
                                    id={`${question.id}-${id}`}
                                    disabled={disabled}
                                    className="
                border border-gray-400 dark:border-gray-500
                text-primary-light dark:text-primary-dark
                data-[state=checked]:bg-primary-light dark:data-[state=checked]:bg-primary-dark
                hover:border-primary-light dark:hover:border-primary-dark
                focus:ring-2 focus:ring-primary-light dark:focus:ring-primary-dark
                transition-colors duration-200
              "
                                />
                                <Label
                                    htmlFor={`${question.id}-${id}`}
                                    className="text-text-light dark:text-text-dark"
                                >
                                    {option}
                                </Label>
                            </div>
                        ))}
                    </RadioGroup>
                    <div></div>
                </CardContent>
            </Card>
        </div>
    );
}

export function QuestionWritten({
                                    question,
                                    selectedValue,
                                    onChange,
                                    disabled,
                                    onEnter, // <-- nuevo prop opcional
                                }: {
    question: Question;
    selectedValue: string | undefined;
    onChange: (val: string) => void;
    disabled: boolean;
    onEnter?: () => void; // <-- función a ejecutar al presionar Enter
}) {
    const [value, setValue] = useState(selectedValue ?? "");

    useEffect(() => {
        const timeout = setTimeout(() => {
            onChange(value);
        }, 500);
        return () => clearTimeout(timeout);
    }, [value]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault(); // evitar salto de línea
            const target = e.target as HTMLTextAreaElement;
            target.blur(); // quitar foco del textarea
            if (onEnter) onEnter(); // avanzar a la siguiente pregunta
        }
    };

    return (
        <div className="space-y-3">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl">{question.question}</CardTitle>
                </CardHeader>
                <CardContent>
                    <Textarea
                        placeholder="Ingresa tu respuesta"
                        value={value}
                        disabled={disabled}
                        onChange={(e) => setValue(e.target.value)}
                        onKeyDown={handleKeyDown} // <-- aquí agregamos
                        className="
                          border border-gray-300 dark:border-gray-600
                          text-text-light dark:text-text-dark
                          bg-background-light dark:bg-background-dark
                          focus:ring-2 focus:ring-primary-light dark:focus:ring-primary-dark
                          transition-colors duration-200
                        "
                    />
                </CardContent>
            </Card>
        </div>
    );
}

export enum Question_Type {
    MULTIPLE_CHOICE,
    WRITTEN,
    TRUE_OR_FALSE,
}

export type Question = {
    id: string;
    number: number;
    question: string;
    question_type: string;
    options: string[];
    score: number;
    devolution: string;
    correct_answer: number;
    student_answer: string;
};

export type Answer = {
    number: number;
    student_answer: string;
};
