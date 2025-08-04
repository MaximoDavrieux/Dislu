import Role from "./role.js";

class UserXCourse {
  user_id: number;
  course_id: number;
  role: Role;
  created_at: Date;

  constructor(
    user_id: number,
    course_id: number,
    role: Role,
    created_at?: Date
  ) {
    this.user_id = user_id;
    this.course_id = course_id;
    this.role = role;

    if (created_at !== undefined) {
      this.created_at = created_at;
    }
  }
}

export default UserXCourse;
