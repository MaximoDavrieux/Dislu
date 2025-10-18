import Repository from "../shared/repository.js";
import { courses_table, user_x_course_table, courses_user_x_course_view } from "../../persistence/drizzle_orm/schema.js";
import { and, eq, inArray, InferSelectModel } from "drizzle-orm";
import { Id } from "../shared/utils/types.js";
import { CourseDataXUser, CreateUserXCourseDTO, UserXCourse } from "./models/user_x_course.js";
import { courses_selector, userCoursesView_selector } from "../../persistence/drizzle_orm/selectors.js";
import { Course, courseUpdateResult } from "../course/models/course.js";
import Role from "./models/role.js";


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
          eq(this.table.course_id, course_id),
          eq(this.table.banned, false)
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
        .where(
          and(
            eq(this.views.coursesData_x_user.user_id, user_id),
            eq(this.views.coursesData_x_user.banned, false)
          )
        )
      );

      return courses
    }
    catch (error: unknown) {
      console.error("Failed to get courses from user" + user_id);
      return undefined;
    }

  }
  public async updateUsers(
    course_id: Id,
    students_to_add: CreateUserXCourseDTO[],
    profesors_to_add: CreateUserXCourseDTO[],
    change_to_student: Id[],
    change_to_profesor: Id[],
    to_remove: Id[],
    re_add: Id[]
  ): Promise<courseUpdateResult | undefined> {

    try {
      const result = (await this.db
        .transaction(async (tx) => {
          if (to_remove.length > 0) {
            await tx
              .update(this.table)
              .set({ banned: true })
              .where(inArray(this.table.id, to_remove));
          }

          if (students_to_add.length > 0) {
            await tx.insert(this.table).values(students_to_add)
          }
          if (profesors_to_add.length > 0) {
            await tx.insert(this.table).values(profesors_to_add)
          }

          await tx
            .update(this.table)
            .set({ role: Role.STUDENT })
            .where(inArray(this.table.user_id, change_to_student));

          await tx
            .update(this.table)
            .set({ role: Role.PROFESSOR })
            .where(inArray(this.table.user_id, change_to_profesor));

          await tx
            .update(this.table)
            .set({ banned: false })
            .where(inArray(this.table.user_id, re_add));

          return {
            added: students_to_add.length + profesors_to_add.length,
            removed: to_remove.length,
            updated: change_to_student.length + change_to_profesor.length,
          };
        })
      )
      return result
    }
    catch (error: unknown) {
      console.error("Failed to get users from course" + course_id);
      return undefined;
    }
  }
}

export default UserXCourseRepository;
