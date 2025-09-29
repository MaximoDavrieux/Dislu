import { eq, and } from "drizzle-orm";
import {
  roadmap_table,
  subject_table,
} from "../../persistence/drizzle_orm/schema.js";
import Repository from "../shared/repository.js";
import { Id } from "../shared/utils/types.js";
import { Roadmap } from "./models/roadmap.js";

class RoadmapRepository extends Repository<typeof roadmap_table> {
  table = roadmap_table; //Acá lo obligo a poner el table asignandolo como un atributo abstracto en Repository
  //Esto ya toma el CRUD del repository
  //Repositry recibe como parametro Course (parametro de tipo)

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
}

export default RoadmapRepository;
