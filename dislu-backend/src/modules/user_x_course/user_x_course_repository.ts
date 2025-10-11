import Repository from "../shared/repository.js";
import { courses_table, user_x_course_table, courses_user_x_course_view } from "../../persistence/drizzle_orm/schema.js";
import { and, eq, InferSelectModel } from "drizzle-orm";
import { Id } from "../shared/utils/types.js";
import { CourseDataXUser, UserXCourse } from "./models/user_x_course.js";
import { courses_selector, userCoursesView_selector } from "../../persistence/drizzle_orm/selectors.js";
import { Course } from "../course/models/course.js";


class UserXCourseRepository extends Repository<typeof user_x_course_table> {
  table = user_x_course_table;
  views = { "coursesData_x_user": courses_user_x_course_view }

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

  public async read_user_courses(user_id: Id): Promise<CourseDataXUser[] | undefined> {
    try {
      const courses = (await this.db
        .select(userCoursesView_selector)
        .from(this.views.coursesData_x_user)
        .where(eq(this.views.coursesData_x_user.user_id, user_id))
      );

      return courses
    }
    catch (error: unknown) {
      console.error("Failed to get courses from user" + user_id);
      return undefined;
    }

  }
}

export default UserXCourseRepository;
