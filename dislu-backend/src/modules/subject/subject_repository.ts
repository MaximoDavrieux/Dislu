import {eq, inArray, InferSelectModel} from "drizzle-orm";
import { subject_table } from "../../persistence/drizzle_orm/schema.js";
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
  }

export default SubjectRepository;
