import { study_material_table } from "../../persistence/drizzle_orm/schema.js";
import Repository from "../shared/repository.js";
import { StudyMaterial } from "./models/study_material.js";
import { Id } from "../shared/utils/types.js";
import { and, eq } from "drizzle-orm";

class StudyMaterialRepository extends Repository<typeof study_material_table> {
  table = study_material_table; //Acá lo obligo a poner el table asignandolo como un atributo abstracto en Repository
  //Esto ya toma el CRUD del repository
  //Repositry recibe como parametro Course (parametro de tipo)
  async list_by_roadmap(roadmap_id: Id): Promise<Array<StudyMaterial>> {
    const material_list = await this.db
      .select()
      .from(this.table)
      .where(
        and(eq(this.table.roadmap_id, roadmap_id))
      );

    return material_list;

  }
}

export default StudyMaterialRepository;
