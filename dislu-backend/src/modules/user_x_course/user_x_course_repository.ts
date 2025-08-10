import Repository from "../shared/repository.js";
import { user_x_course_table } from "../../persistence/drizzle_orm/schema.js";

class UserXCourseRepository extends Repository<typeof user_x_course_table> {
  table = user_x_course_table;
}

export default UserXCourseRepository;
