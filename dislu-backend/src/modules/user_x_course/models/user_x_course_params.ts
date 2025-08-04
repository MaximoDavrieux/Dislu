import Role from "./role";

interface UserXCourseParams {
  id?: number;
  user_id: number;
  course_id: number;
  role: Role;
  created_at?: Date;
}
export default UserXCourseParams;
