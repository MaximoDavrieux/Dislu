import { courses_table, student_profesor_view } from "../../../persistence/drizzle_orm/schema.js";
import { InferInsertModel, InferSelectModel, InferSelectViewModel } from "drizzle-orm";

export type Course = InferSelectModel<typeof courses_table>;
export type CreateCourseDTO = InferInsertModel<typeof courses_table>;

export type CourseUser = InferSelectViewModel<typeof student_profesor_view>;
