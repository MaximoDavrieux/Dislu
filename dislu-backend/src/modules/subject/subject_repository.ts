import { and, eq, inArray, count, avg, countDistinct } from "drizzle-orm";
import {
  exam_question_table,
  exam_table,
  learning_progress_table,
  roadmap_table,
  student_x_subject_table,
  subject_table,
  user_x_course_table,
} from "../../persistence/drizzle_orm/schema.js";
import Repository from "../shared/repository.js";
import { Id } from "../shared/utils/types.js";

class SubjectRepository extends Repository<typeof subject_table> {
  table = subject_table; //Acá lo obligo a poner el table asignandolo como un atributo abstracto en Repository
  //Esto ya toma el CRUD del repository
  //Repositry recibe como parametro Course (parametro de tipo)

  public async bulk_delete(ids: Array<Id>): Promise<void> {
    await this.db.delete(this.table).where(inArray(this.table.id, ids));
  }

  async get_subjects_in_roadmap(roadmap_id: Id) {
    const [t] = await this.db
      .select()
      .from(this.table)
      .where(eq(this.table.roadmap_id, roadmap_id));

    return [t];
  }

  async list_subjects_in_roadmap(roadmap_id: Id) {
    const t = await this.db
      .select()
      .from(this.table)
      .where(eq(this.table.roadmap_id, roadmap_id));

    return t;
  }
  //-------------------------------------------------------------------------------------------------------
  async get_completition_average(id: Id): Promise<Record<string, number>> {
    const [total] = await this.db
      .select({ data: avg(learning_progress_table.completition_level) })
      .from(learning_progress_table)
      .innerJoin(
        student_x_subject_table,
        eq(
          learning_progress_table.id,
          student_x_subject_table.actual_learning_progress
        )
      )
      .innerJoin(
        user_x_course_table,
        eq(student_x_subject_table.student_id, user_x_course_table.id)
      )
      .where(
        and(
          eq(student_x_subject_table.subject_id, id),
          eq(user_x_course_table.role, "STUDENT")
        )
      );

    if (!total || total.data === null) {
      return { data: 0 };
    }
    return { data: Number(total.data) };
  }

  async get_total_exam(id: Id): Promise<Record<string, number>> {
    const [total] = await this.db
      .select({ data: count() })
      .from(exam_table)
      .innerJoin(
        student_x_subject_table,
        eq(exam_table.student_x_subject_id, student_x_subject_table.id)
      )
      .innerJoin(
        user_x_course_table,
        eq(student_x_subject_table.student_id, user_x_course_table.id)
      )
      .where(
        and(
          eq(student_x_subject_table.subject_id, id),
          eq(user_x_course_table.role, "STUDENT")
        )
      );

    return { data: Number(total.data) };
  }

  async avg_exam_scores(id: Id): Promise<Record<string, number>> {
    const [total] = await this.db
      .select({ data: avg(exam_question_table.score) })
      .from(exam_question_table)
      .innerJoin(exam_table, eq(exam_question_table.exam_id, exam_table.id))
      .innerJoin(
        student_x_subject_table,
        eq(exam_table.student_x_subject_id, student_x_subject_table.id)
      )
      .innerJoin(
        user_x_course_table,
        eq(student_x_subject_table.student_id, user_x_course_table.id)
      )
      .where(
        and(
          eq(student_x_subject_table.subject_id, id),
          eq(user_x_course_table.role, "STUDENT")
        )
      );

    if (!total || total.data === null) {
      return { data: 0 };
    }
    return { data: Number(total.data) * 10 };
  }

  async count_active_students(id: Id): Promise<Record<string, number>> {
    const [total] = await this.db
      .select({ data: countDistinct(exam_table.student_x_subject_id) })
      .from(exam_table)
      .innerJoin(
        student_x_subject_table,
        eq(exam_table.student_x_subject_id, student_x_subject_table.id)
      )
      .innerJoin(
        user_x_course_table,
        eq(student_x_subject_table.student_id, user_x_course_table.id)
      )
      .where(
        and(
          eq(student_x_subject_table.subject_id, id),
          eq(user_x_course_table.role, "STUDENT")
        )
      );

    return { data: Number(total.data) };
  }

  //-------------------------------------------------------------------------------------------------------
}

export default SubjectRepository;
