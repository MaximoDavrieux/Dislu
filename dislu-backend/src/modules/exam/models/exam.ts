import { exam_table } from "../../../persistence/drizzle_orm/schema.js";
import { InferInsertModel, InferSelectModel } from "drizzle-orm";

export type Exam = InferSelectModel<typeof exam_table>;
export type CreateExamDTO = InferInsertModel<typeof exam_table>;
