import { drizzle, NodePgDatabase } from "drizzle-orm/node-postgres";
import { PgTable, PgTableWithColumns } from "drizzle-orm/pg-core";
import { Attributes, Id } from "./utils/types.js";
import { eq, InferInsertModel, InferSelectModel } from "drizzle-orm";

abstract class Repository<T extends PgTable> {
  db: NodePgDatabase;
  protected abstract table: PgTableWithColumns<any>;

  constructor() {
    this.db = drizzle(process.env.DB_URL!);
    type InferUpdateModel<T> = InferSelectModel<typeof this.table>;
  }

  public async create(entity: InferInsertModel<T>): Promise<Id | undefined> {
    //Agregar manejo de errores

    let attributes = { ...entity } as Attributes;
    attributes.created_at = new Date();
    attributes.modified_at = new Date();

    const [result] = await this.db
      .insert(this.table)
      .values(attributes)
      .returning({ id: this.table.id });

    return result.id;
  }

  async read_by_id(id: Id): Promise<InferSelectModel<T> | undefined> {
    const [t] = (await this.db
      .select()
      .from(this.table)
      .where(eq(this.table.id, id))
      .limit(1)) as [InferSelectModel<T>];

    return t;
  }

  async update(
    t: InferSelectModel<T>
  ): Promise<InferSelectModel<T> | undefined> {
    const { id, created_at, ...rest } = t;

    const to_update = {
      ...rest,
      modified_at: new Date(),
    };

    const [updated_t] = (await this.db
      .update(this.table)
      .set(to_update)
      .where(eq(this.table.id, id))
      .returning()) as [InferSelectModel<T>];

    return updated_t;
  }
  async delete(id: Id): Promise<void> {
    await this.db.delete(this.table).where(eq(this.table.id, id));
  }
}

export default Repository;
