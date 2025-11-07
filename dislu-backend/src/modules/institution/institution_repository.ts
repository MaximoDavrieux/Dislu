import Repository from "../shared/repository.js";
import {
  courses_table,
  institution_table,
  student_profesor_view,
  roadmap_table,
} from "../../persistence/drizzle_orm/schema.js";
import { Id } from "../shared/utils/types";
import { and, eq, InferSelectModel } from "drizzle-orm";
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
}

export default InstitutionRepository;
