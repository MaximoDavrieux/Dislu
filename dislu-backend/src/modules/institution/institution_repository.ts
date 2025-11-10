import Repository from "../shared/repository.js";
import {
  courses_table,
  institution_table,
  student_profesor_view,
  roadmap_table,
  users_table,
  user_x_course_table,
  learning_progress_table,
  student_x_subject_table,
  exam_table,
  subject_table,
  conversation_table,
  message_table,
} from "../../persistence/drizzle_orm/schema.js";
import { Id } from "../shared/utils/types";
import {
  and,
  avg,
  count,
  countDistinct,
  desc,
  eq,
  InferSelectModel,
  sql,
} from "drizzle-orm";
import { Institution } from "./models/institution";

class InstitutionRepository extends Repository<typeof institution_table> {
  table = institution_table; //Acá lo obligo a poner el table asignandolo como un atributo abstracto en Repository
  //Esto ya toma el CRUD del repository
  //Repositry recibe como parametro Course (parametro de tipo)

  async read_by_name(name: string): Promise<Institution> {
    const [t] = await this.db
      .select()
      .from(this.table)
      .where(eq(this.table.name, name));
    return t;
  }

  async list_professors(id: Id): Promise<any[]> {
    // Returns all professors that belong to courses for a given institution id
    const results = await this.db
      .select({
        user_id: student_profesor_view.user_id,
        course_id: student_profesor_view.course_id,
      })
      .from(student_profesor_view)
      .innerJoin(
        courses_table,
        eq(student_profesor_view.course_id, courses_table.id)
      )
      .where(
        and(
          eq(courses_table.institution_id, id),
          eq(student_profesor_view.role, "PROFESSOR")
        )
      );
    return results;
  }

  async list_students(id: Id): Promise<any[]> {
    // Returns all students that belong to courses for a given institution id
    const results = await this.db
      .select({
        user_id: student_profesor_view.user_id,
        course_id: student_profesor_view.course_id,
      })
      .from(student_profesor_view)
      .innerJoin(
        courses_table,
        eq(student_profesor_view.course_id, courses_table.id)
      )
      .where(
        and(
          eq(courses_table.institution_id, id),
          eq(student_profesor_view.role, "STUDENT")
        )
      );
    return results;
  }

  async list_roadmaps(id: Id): Promise<any[]> {
    // Returns all roadmaps that belong to courses for a given institution id
    const results = await this.db
      .select()
      .from(roadmap_table)
      .innerJoin(courses_table, eq(roadmap_table.course_id, courses_table.id))
      .where(eq(courses_table.institution_id, id));
    return results;
  }

  /*
  --------------METRICS--------------
  */

  async get_total_users(id: Id): Promise<any> {
    const [total] = await this.db
      .select({ data: count() })
      .from(users_table)
      .where(eq(users_table.institution_id, id));

    return total;
  }

  async get_total_courses(id: Id): Promise<any> {
    const [total] = await this.db
      .select({ data: count() })
      .from(courses_table)
      .where(eq(courses_table.institution_id, id));

    return total;
  }

  async get_total_roadmaps(id: Id): Promise<any> {
    const [total] = await this.db
      .select({ data: count() })
      .from(roadmap_table)
      .innerJoin(courses_table, eq(roadmap_table.course_id, courses_table.id))
      .where(eq(courses_table.institution_id, id));

    return total;
  }

  async get_total_students(id: Id): Promise<any> {
    const [total] = await this.db
      .selectDistinct({ data: countDistinct(user_x_course_table.user_id) })
      .from(user_x_course_table)
      .innerJoin(
        courses_table,
        eq(user_x_course_table.course_id, courses_table.id)
      )
      .where(
        and(
          eq(courses_table.institution_id, id),
          eq(user_x_course_table.role, "STUDENT")
        )
      );

    return total;
  }

  async get_average_progress(id: Id): Promise<any> {
    const [total] = await this.db
      .selectDistinct({ data: avg(learning_progress_table.completition_level) })
      .from(student_x_subject_table)
      .innerJoin(
        learning_progress_table,
        eq(
          learning_progress_table.id,
          student_x_subject_table.actual_learning_progress
        )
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
        and(
          eq(courses_table.institution_id, id),
          eq(user_x_course_table.role, "STUDENT")
        )
      );

    return total;
  }

  async get_total_generated_exams(id: Id): Promise<any> {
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
        and(
          eq(courses_table.institution_id, id),
          eq(user_x_course_table.role, "STUDENT")
        )
      );

    return total;
  }

  async get_total_professors(id: Id): Promise<any> {
    const [total] = await this.db
      .select({ data: countDistinct(user_x_course_table.user_id) })
      .from(user_x_course_table)
      .innerJoin(
        courses_table,
        eq(user_x_course_table.course_id, courses_table.id)
      )
      .where(
        and(
          eq(courses_table.institution_id, id),
          eq(user_x_course_table.role, "PROFESSOR")
        )
      );

    return total;
  }

  async get_total_professors_assignation(id: Id): Promise<any> {
    const [total] = await this.db
      .select({ data: count() })
      .from(user_x_course_table)
      .innerJoin(
        courses_table,
        eq(user_x_course_table.course_id, courses_table.id)
      )
      .where(
        and(
          eq(courses_table.institution_id, id),
          eq(user_x_course_table.role, "PROFESSOR")
        )
      );

    return total;
  }

  async get_total_subjects(id: Id): Promise<any> {
    const [total] = await this.db
      .select({ data: count() })
      .from(subject_table)
      .innerJoin(roadmap_table, eq(roadmap_table.id, subject_table.roadmap_id))
      .innerJoin(courses_table, eq(roadmap_table.course_id, courses_table.id))
      .where(eq(courses_table.institution_id, id));

    return total;
  }

  async get_total_conversations(id: Id): Promise<any> {
    const [total] = await this.db
      .select({ data: count() })
      .from(conversation_table)
      .innerJoin(
        roadmap_table,
        eq(roadmap_table.id, conversation_table.roadmap_id)
      )
      .innerJoin(courses_table, eq(roadmap_table.course_id, courses_table.id))
      .where(eq(courses_table.institution_id, id));

    return total;
  }

  async get_total_messages(id: Id): Promise<any> {
    const [total] = await this.db
      .select({ data: count() })
      .from(message_table)
      .innerJoin(
        conversation_table,
        eq(conversation_table.id, message_table.conversation_id)
      )
      .innerJoin(
        roadmap_table,
        eq(roadmap_table.id, conversation_table.roadmap_id)
      )
      .innerJoin(courses_table, eq(roadmap_table.course_id, courses_table.id))
      .where(
        and(
          eq(courses_table.institution_id, id),
          eq(message_table.conversation_actor, "user")
        )
      );

    return total;
  }

  async top_active_courses(id: Id): Promise<any> {
    const results = await this.db
      .select({
        course: courses_table.name,
        students: countDistinct(user_x_course_table.user_id),
        exams: countDistinct(exam_table.id),
        activity: sql<number>`COALESCE(CAST(COUNT(DISTINCT ${exam_table.id}) AS FLOAT) / NULLIF(COUNT(DISTINCT ${user_x_course_table.user_id}), 0), 0)`,
      })
      .from(courses_table)
      .leftJoin(
        user_x_course_table,
        and(
          eq(user_x_course_table.course_id, courses_table.id),
          eq(user_x_course_table.role, "STUDENT")
        )
      )
      .leftJoin(
        student_x_subject_table,
        eq(student_x_subject_table.student_id, user_x_course_table.id)
      )
      .leftJoin(
        exam_table,
        eq(exam_table.student_x_subject_id, student_x_subject_table.id)
      )
      .where(eq(courses_table.institution_id, id))
      .groupBy(courses_table.id, courses_table.name)
      .orderBy(
        desc(
          sql`CAST(COUNT(DISTINCT ${exam_table.id}) AS FLOAT) / NULLIF(COUNT(DISTINCT ${user_x_course_table.user_id}), 0)`
        )
      )
      .limit(5);

    console.log(results);
    return results;
  }
}

export default InstitutionRepository;
