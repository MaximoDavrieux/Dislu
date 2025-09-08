import { drizzle, NodePgDatabase } from "drizzle-orm/node-postgres";
import { PgTable, PgTableWithColumns } from "drizzle-orm/pg-core";
import { Attributes, Id } from "./utils/types.js";
import { eq, InferInsertModel, InferSelectModel } from "drizzle-orm";
import { users_table } from "../../persistence/drizzle_orm/schema.js";

abstract class Repository<T extends PgTable> {
  db: NodePgDatabase;
  protected abstract table: PgTableWithColumns<any>;

  constructor() {
    this.db = drizzle(process.env.DB_URL!);
  }

  public async create(entity: InferInsertModel<T>): Promise<Id | undefined> {
    //Agregar manejo de errores

    let attributes = { ...entity } as Attributes;
    attributes.created_at = new Date();
    attributes.modified_at = new Date();

    console.log("Inserting register");
    try {
      const [result] = await this.db
        .insert(this.table)
        .values(attributes)
        .returning({ id: this.table.id });


      return result.id;
    }
    catch (error: unknown) {

      console.error("Failed to create register:", attributes, "on table:", this.table);
      return undefined;
    }
  }
  //WARNING: Chatgpt me tiro veinte cosas destintas para hacer esto y al final le clave dos any al seletor y listo
  async read_by_id(
    id: Id,
    selector?: any
  ): Promise<InferSelectModel<T> | undefined> {
    try {
      console.log("Selector " + selector);
      const [t] = (await this.db
        .select(selector as any)
        .from(this.table)
        .where(eq(this.table.id, id))
        .limit(1)) as [InferSelectModel<T>];

      return t;
    }
    catch (error: unknown) {
      console.error("Failed to find the register with id:", id, "on table:", this.table);
      return undefined;
    }
  }

  async read_all(
    selector?: any
  ): Promise<InferSelectModel<T>[] | undefined> {
    try {
      console.log("Selector " + selector);
      const t = (await this.db
        .select(selector as any)
        .from(this.table)
      ) as [InferSelectModel<T>];
      return t;
    }
    catch (error: unknown) {
      console.error("Failed to find the registers on table:", this.table);
      return undefined;
    }
  }



  async update() { }
  async delete() { }
}

export default Repository;
