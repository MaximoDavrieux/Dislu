import { user_x_course_table } from "../../../persistence/drizzle_orm/schema.js";
import { InferInsertModel, InferSelectModel } from "drizzle-orm";

export type UserXCourse = InferSelectModel<typeof user_x_course_table>;
export type CreateUserXCourseDTO = InferInsertModel<typeof user_x_course_table>;
