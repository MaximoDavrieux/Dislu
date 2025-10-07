import {
  student_x_subject_table,
  user_x_subject_view,
} from "../../../persistence/drizzle_orm/schema.js";
import {
  InferInsertModel,
  InferSelectModel,
  InferSelectViewModel,
} from "drizzle-orm";

export type StudentXSubject = InferSelectModel<typeof student_x_subject_table>;
export type CreateStudentXSubjectDTO = InferInsertModel<
  typeof student_x_subject_table
>;

export type UpdateSXSDTO = Partial<
  Omit<CreateStudentXSubjectDTO, "id" | "created_at" | "modified_at">
>;

export type SubjectDataXUser = InferSelectViewModel<typeof user_x_subject_view>;
