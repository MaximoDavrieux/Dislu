import { courses_table } from "../../../persistence/drizzle_orm/schema.js";
import { InferInsertModel, InferSelectModel } from "drizzle-orm";

export type Course = InferSelectModel<typeof courses_table>;
export type CreateCourseDTO = InferInsertModel<typeof courses_table>;
