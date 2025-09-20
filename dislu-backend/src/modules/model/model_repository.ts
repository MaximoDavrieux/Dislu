import { and, eq, ne } from "drizzle-orm";
import { model_table } from "../../persistence/drizzle_orm/schema.js";
import Repository from "../shared/repository.js";
import { Model } from "./models/model.js";
import { Id } from "../shared/utils/types.js";

class ModelRepository extends Repository<typeof model_table> {
  table = model_table; //Acá lo obligo a poner el table asignandolo como un atributo abstracto en Repository
  //Esto ya toma el CRUD del repository
  //Repositry recibe como parametro Course (parametro de tipo)

  public async read_by_name(name: string): Promise<Model | undefined> {
    const [model] = (await this.db
      .select()
      .from(this.table)
      .where(and(eq(this.table.name, name), eq(this.table.enabled, true)))
      .limit(1)) as [Model];

    return model;
  }

  public async disable_models_by_name(name: string) {
    await this.db
      .update(this.table)
      .set({ enabled: false })
      .where(eq(this.table.name, name));
  }

  public async disable_models_by_name_and_not_id(id: Id, name: string) {
    await this.db
      .update(this.table)
      .set({ enabled: false })
      .where(and(ne(this.table.id, id), eq(this.table.name, name)));
  }
}

export default ModelRepository;
