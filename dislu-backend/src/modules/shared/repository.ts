import { drizzle, NodePgDatabase } from "drizzle-orm/node-postgres";
import { PgTable, PgTableWithColumns } from "drizzle-orm/pg-core";
import { Attributes, Id } from "./utils/types.js";
import { eq, InferInsertModel, InferSelectModel } from "drizzle-orm";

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

  async read_by_id(id: Id): Promise<InferSelectModel<T> | undefined> {
    try {
      const [t] = (await this.db
        .select()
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

  async update() { }
  async delete() { }
}

export default Repository;
