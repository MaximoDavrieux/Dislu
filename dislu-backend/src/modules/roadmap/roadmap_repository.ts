import { eq, and, avg, countDistinct, count } from "drizzle-orm";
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
import { Roadmap } from "./models/roadmap.js";

class RoadmapRepository extends Repository<typeof roadmap_table> {
  table = roadmap_table; //Acá lo obligo a poner el table asignandolo como un atributo abstracto en Repository
  //Esto ya toma el CRUD del repository
  //Repositry recibe como parametro Course (parametro de tipo)

    async update(model: Partial<Roadmap> & { id: Id }): Promise<Roadmap> {
        await this.db
            .update(this.table)
            .set(model)
            .where(eq(this.table.id, model.id));

        const updated = await this.read_by_id(model.id);

        if (!updated) {
            // Esto solo pasa si se borró entre el update y el select (muy improbable)
            throw new Error("Unexpected: update succeeded but roadmap not found");
        }

        return updated;
    }

  async read_by_name(
    course_id: Id,
    name: string
  ): Promise<Roadmap | undefined> {
    const [roadmap] = (await this.db
      .select()
      .from(this.table)
      .where(
        and(
          eq(this.table.course_id, course_id),
          eq(this.table.name, name),
          eq(this.table.enabled, true)
        )
      )
      .limit(1)) as [Roadmap];

    return roadmap;
  }

  async read_by_subject_id(subject_id: Id): Promise<Roadmap | undefined> {
    const [subject] = await this.db
      .select({ roadmap_id: subject_table.roadmap_id })
      .from(subject_table)
      .where(eq(subject_table.id, subject_id))
      .limit(1);

    if (!subject || !subject.roadmap_id) {
      return undefined;
    }

    const [roadmap] = (await this.db
      .select()
      .from(this.table)
      .where(
        and(eq(this.table.id, subject.roadmap_id), eq(this.table.enabled, true))
      )
      .limit(1)) as [Roadmap];

    return roadmap;
  }
  async list_by_course(course_id: Id): Promise<Array<Roadmap>> {
    const roadmap_list = await this.db
      .select()
      .from(this.table)
      .where(
        and(eq(this.table.course_id, course_id), eq(this.table.enabled, true))
      );

    return roadmap_list;
  }

  //------------------------------------------------------------------

  async count_active_students(id: Id): Promise<Record<string, number>> {
    const [total] = await this.db
      .select({ data: countDistinct(user_x_course_table.user_id) })
      .from(exam_table)
      .innerJoin(
        student_x_subject_table,
        eq(exam_table.student_x_subject_id, student_x_subject_table.id)
      )
      .innerJoin(
        subject_table,
        eq(subject_table.id, student_x_subject_table.subject_id)
      )
      .innerJoin(
        user_x_course_table,
        eq(student_x_subject_table.student_id, user_x_course_table.id)
      )
      .where(
        and(
          eq(subject_table.roadmap_id, id),
          eq(user_x_course_table.role, "STUDENT")
        )
      );

    return { data: Number(total.data) };
  }
}

export default RoadmapRepository;
