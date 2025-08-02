import { drizzle, NodePgDatabase } from "drizzle-orm/node-postgres";
import { PgTableWithColumns } from "drizzle-orm/pg-core";
import { Attributes, Id } from "./utils/types";

abstract class Repository<T> {
  private db: NodePgDatabase;
  protected abstract table: PgTableWithColumns<any>;

  constructor() {
    this.db = drizzle(process.env.DATABASE_URL!);
  }

  public async create(entity: T): Promise<Id | undefined> {
    //Agregar manejo de errores

    let attributes = { ...entity } as Attributes;
    attributes.created_at = new Date();

    const [id] = await this.db
      .insert(this.table)
      .values(attributes)
      .returning({ id: this.table.id });

    return id;
  }

  async read(id: Id): Promise<T | undefined> {
    return undefined;
  }
  async update() {}
  async delete() {}
}

export default Repository;
