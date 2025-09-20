import { exam_question_table } from "../../../persistence/drizzle_orm/schema.js";
import { InferInsertModel, InferSelectModel } from "drizzle-orm";

export type ExamQuestion = InferSelectModel<typeof exam_question_table>;
export type CreateExamQuestionDTO = InferInsertModel<
  typeof exam_question_table
>;
