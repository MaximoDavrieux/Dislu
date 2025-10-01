export type GeneratedQuestion =
  | MultipleChoiceQuestion
  | TrueOrFalseQuestion
  | Question;

export interface MultipleChoiceQuestion extends Question {
  options: Array<string>;
  correct_answer: number;
}

export interface TrueOrFalseQuestion extends Question {
  correct_answer: number; // 0 si es falso, 1 si es verdadero
}

interface Question {
  // Written usaria esta
  number: number;
  question: string;
  question_type: QuestionTypeEnum;
  score: number;
}

type QuestionTypeEnum = "MULTIPLE_CHOICE" | "WRITTEN" | "TRUE_OR_FALSE";

export default GeneratedQuestion;
