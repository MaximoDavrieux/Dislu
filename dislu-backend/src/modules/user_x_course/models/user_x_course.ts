import { user_x_course_table } from "../../../persistence/drizzle_orm/schema.js";
import { InferInsertModel, InferSelectModel, InferSelectViewModel } from "drizzle-orm";
import { courses_user_x_course_view } from "../../../persistence/drizzle_orm/schema.js";

export type UserXCourse = InferSelectModel<typeof user_x_course_table>;
export type CreateUserXCourseDTO = InferInsertModel<typeof user_x_course_table>;
export type CourseDataXUser = InferSelectViewModel<typeof courses_user_x_course_view>


