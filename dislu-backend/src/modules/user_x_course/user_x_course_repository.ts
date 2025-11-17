import Repository from "../shared/repository.js";
import {
  courses_table,
  user_x_course_table,
  courses_user_x_course_view,
  users_table,
} from "../../persistence/drizzle_orm/schema.js";
import { and, eq, inArray, InferSelectModel } from "drizzle-orm";
import { Id } from "../shared/utils/types.js";
import {
  CourseDataXUser,
  CreateUserXCourseDTO,
  UserXCourse,
} from "./models/user_x_course.js";
import {
  courses_selector,
  userCoursesView_selector,
} from "../../persistence/drizzle_orm/selectors.js";
import { Course, courseUpdateResult } from "../course/models/course.js";
import Role from "./models/role.js";

class UserXCourseRepository extends Repository<typeof user_x_course_table> {
  table = user_x_course_table;
  views = { coursesData_x_user: courses_user_x_course_view };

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
  public async read_by_user_and_course_banned(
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
        )
      )
      .limit(1);

    return user_x_course;
  }

  public async get_professor_by_external_id(
    external_reference: Id
  ): Promise<Array<UserXCourse>> {
    const user_x_courses = await this.db
      .select({
        id: this.table.id,
        user_id: this.table.user_id,
        course_id: this.table.course_id,
        role: this.table.role,
        banned: this.table.banned,
        created_at: this.table.created_at,
        modified_at: this.table.modified_at,
      })
      .from(this.table)
      .innerJoin(users_table, eq(this.table.user_id, users_table.id))
      .where(
        and(
          eq(this.table.role, "PROFESSOR"),
          eq(users_table.external_reference, external_reference)
        )
      );
    return user_x_courses;
  }

  public async read_user_courses(
    user_id: Id
  ): Promise<CourseDataXUser[] | undefined> {
    try {
      const courses = await this.db
        .select(userCoursesView_selector)
        .from(this.views.coursesData_x_user)
        .where(
          and(
            eq(this.views.coursesData_x_user.user_id, user_id),
            eq(this.views.coursesData_x_user.banned, false)
          )
        );

      return courses;
    } catch (error: unknown) {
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
      await this.db.transaction(async (tx) => {
        if (to_remove.length > 0) {
          await tx
            .update(this.table)
            .set({ banned: true })
            .where(inArray(this.table.id, to_remove));
        }

        if (students_to_add.length > 0) {
          await tx.insert(this.table).values(students_to_add);
        }
        if (profesors_to_add.length > 0) {
          await tx.insert(this.table).values(profesors_to_add);
        }

        await tx
          .update(this.table)
          .set({ role: Role.STUDENT })
          .where(and(inArray(this.table.user_id, change_to_student),
            eq(this.table.course_id, course_id))
          );

        await tx
          .update(this.table)
          .set({ role: Role.PROFESSOR })
          .where(and(inArray(this.table.user_id, change_to_profesor),
            eq(this.table.course_id, course_id))
          );

        await tx
          .update(this.table)
          .set({ banned: false })
          .where(inArray(this.table.user_id, re_add));
      });
      const summary: courseUpdateResult = {
        added: students_to_add.length + profesors_to_add.length,
        removed: to_remove.length,
        updated: change_to_student.length + change_to_profesor.length,
      };

      return summary;
    } catch (error: unknown) {
      console.error("Failed to get users from course" + course_id);
      return undefined;
    }
  }
}

export default UserXCourseRepository;
