import Repository from "../shared/repository.js";
import { institution_table } from "../../persistence/drizzle_orm/schema.js";
import {Id} from "../shared/utils/types";
import {eq, InferSelectModel} from "drizzle-orm";
import {Institution} from "./models/institution";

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
}

export default InstitutionRepository;
