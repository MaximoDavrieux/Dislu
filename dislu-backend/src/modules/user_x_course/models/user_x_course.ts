import Params from "../../shared/models/params.js";
import Role from "./role.js";
import UserXCourseParams from "./user_x_course_params.js";

class UserXCourse {
  id?: number;
  user_id: number;
  course_id: number;
  role: Role;
  created_at?: Date;

  constructor({
    user_id,
    course_id,
    role,
    created_at,
    id,
  }: Params<UserXCourse>) {
    this.user_id = user_id;
    this.course_id = course_id;
    this.role = role;

    if (created_at !== undefined) {
      this.created_at = created_at;
    }

    if (id !== undefined) {
      this.id = id;
    }
  }
}

export default UserXCourse;
