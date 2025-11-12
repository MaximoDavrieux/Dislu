import {
  courses_table,
  exam_table,
  roadmap_table,
  student_profesor_view,
  student_x_subject_table,
  subject_table,
  user_x_course_table,
  users_table,
} from "../../persistence/drizzle_orm/schema.js";
import Repository from "../shared/repository.js";
import { and, count, eq } from "drizzle-orm";
import { CourseUser } from "./models/course.js";
import { Id } from "../shared/utils/types.js";
//import { home_courses_view, courses_user_x_course_view } from "../../persistence/drizzle_orm/views.js";

class CourseRepository extends Repository<typeof courses_table> {
  table = courses_table; //Acá lo obligo a poner el table asignandolo como un atributo abstracto en Repository
  //NOTE: No se porque hice dos views parecidas
  views = {
    //home: home_courses_view,
    //user_x_course: courses_user_x_course_view,
    students_professors: student_profesor_view,
  };

  public async getCourseUsers(
    course_id: string
  ): Promise<CourseUser[] | undefined> {
    try {
      const users = await this.db
        .select()
        .from(this.views.students_professors)
        .where(
          and(
            eq(this.views.students_professors.course_id, course_id),
            eq(this.views.students_professors.banned, false)
          )
        );

      return users;
    } catch (error: unknown) {
      console.error("Failed to get users from course" + course_id);
      return undefined;
    }
  }

  async get_total_students(id: Id): Promise<any> {
    const [total] = await this.db
      .select({ data: count() })
      .from(user_x_course_table)
      .innerJoin(
        courses_table,
        eq(user_x_course_table.course_id, courses_table.id)
      )
      .where(
        and(eq(courses_table.id, id), eq(user_x_course_table.role, "STUDENT"))
      );

    return total;
  }

  async count_generated_exams(id: Id): Promise<any> {
    const [total] = await this.db
      .select({ data: count() })
      .from(exam_table)
      .innerJoin(
        student_x_subject_table,
        eq(exam_table.student_x_subject_id, student_x_subject_table.id)
      )
      .innerJoin(
        user_x_course_table,
        eq(user_x_course_table.id, student_x_subject_table.student_id)
      )
      .innerJoin(
        courses_table,
        eq(user_x_course_table.course_id, courses_table.id)
      )
      .where(
        and(eq(courses_table.id, id), eq(user_x_course_table.role, "STUDENT"))
      );

    return total;
  }

  async count_generated_subjects(id: Id): Promise<any> {
    const [total] = await this.db
      .select({ data: count() })
      .from(subject_table)
      .innerJoin(roadmap_table, eq(subject_table.roadmap_id, roadmap_table.id))
      .where(eq(roadmap_table.course_id, id));

    return total;
  }
}

export default CourseRepository;
