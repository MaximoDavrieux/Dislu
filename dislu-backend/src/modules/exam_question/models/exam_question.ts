import { exam_question_table } from "../../../persistence/drizzle_orm/schema.js";
import { InferInsertModel, InferSelectModel } from "drizzle-orm";

export type ExamQuestion = InferSelectModel<typeof exam_question_table>;
export type CreateExamQuestionDTO = InferInsertModel<
  typeof exam_question_table
>;

export interface ExamQuestionPrompt {
  number: number;
  question: string;
  question_type: "MULTIPLE_CHOICE" | "WRITTEN" | "TRUE_OR_FALSE";
  options: Array<string>;
  correct_answer: number;
}
