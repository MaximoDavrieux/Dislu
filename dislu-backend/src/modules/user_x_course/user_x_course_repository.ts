import Repository from "../shared/repository.js";
import { user_x_course_table } from "../../persistence/schema.js";
import UserXCourse from "./models/user_x_course.js";

class UserXCourseRepository extends Repository<UserXCourse> {
  table = user_x_course_table;
}

export default UserXCourseRepository;
