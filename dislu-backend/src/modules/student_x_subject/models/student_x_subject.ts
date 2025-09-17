import { student_x_subject_table } from "../../../persistence/drizzle_orm/schema.js";
import { InferInsertModel, InferSelectModel } from "drizzle-orm";

export type StudentXSubject = InferSelectModel<typeof student_x_subject_table>;
export type CreateStudentXSubjectDTO = InferInsertModel<
  typeof student_x_subject_table
>;
