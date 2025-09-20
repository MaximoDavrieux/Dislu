import Repository from "../shared/repository.js";
import { user_x_course_table } from "../../persistence/drizzle_orm/schema.js";
import { and, eq } from "drizzle-orm";
import { Id } from "../shared/utils/types.js";
import { UserXCourse } from "./models/user_x_course.js";

class UserXCourseRepository extends Repository<typeof user_x_course_table> {
  table = user_x_course_table;

  public async read_by_user_and_course(
    user_id: Id,
    course_id: Id
  ): Promise<UserXCourse> {
    const [user_x_course] = await this.db
      .select()
      .from(this.table)
      .where(
        and(
          eq(this.table.user_id, user_id),
          eq(this.table.course_id, course_id)
        )
      )
      .limit(1);

    return user_x_course;
  }
}

export default UserXCourseRepository;
