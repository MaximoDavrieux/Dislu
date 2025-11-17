import {
  courses_table,
  student_profesor_view,
} from "../../../persistence/drizzle_orm/schema.js";
import {
  InferInsertModel,
  InferSelectModel,
  InferSelectViewModel,
} from "drizzle-orm";
import { Id } from "../../shared/utils/types.js";
import Role from "../../user_x_course/models/role.js";

export type Course = InferSelectModel<typeof courses_table>;
export type CreateCourseDTO = InferInsertModel<typeof courses_table>;


export type UpdateCourseDTO = Partial<CreateCourseDTO>;
export type CourseUser = InferSelectViewModel<typeof student_profesor_view>;

export type CreateCourseDTOAux = InferInsertModel<typeof courses_table> & {
  professor_id: string;
};

export type UpdateCourseUsersDTO = {
  students: Id[];
  profesors: Id[];
};

export type AddUser = {
  user_id: Id;
};

export type RemoveUserDTO = {
  user_id: Id;
  course_id: Id;
};

export type AddUserDTO = {
  user_id: Id;
  course_id: Id;
  role: Role;
};

export type courseUpdateResult = {
  added: number;
  updated: number;
  removed: number;
};
