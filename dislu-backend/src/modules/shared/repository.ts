import { drizzle, NodePgDatabase } from "drizzle-orm/node-postgres";
import {
  PgTable,
  PgTableWithColumns,
  PgView,
  PgViewWithSelection,
} from "drizzle-orm/pg-core";
import { Attributes, Id } from "./utils/types.js";
import {
  eq,
  InferInsertModel,
  InferSelectModel,
  SQL,
  ilike,
  or,
  SQLWrapper,
} from "drizzle-orm";

import { users_table } from "../../persistence/drizzle_orm/schema.js";
import { getDbConnection } from "../../persistence/drizzle_orm/db.js";

abstract class Repository<T extends PgTable> {
  db: NodePgDatabase;
  protected abstract table: PgTableWithColumns<any>;
  protected views: { [key: string]: PgView } = {};
  //NOTE: Ver de agregar las views que tenga la tabla
  constructor() {
    this.db = getDbConnection();
  }

  public async create(entity: InferInsertModel<T>): Promise<Id | undefined> {
    //Agregar manejo de errores

    let attributes = { ...entity } as Attributes;
    attributes.created_at = new Date();
    attributes.modified_at = new Date();

    try {
      const [result] = await this.db
        .insert(this.table)
        .values(attributes)
        .returning({ id: this.table.id });

      return result.id;
    } catch (error: unknown) {
      console.error(
        "Failed to create register:",
        attributes,
        "on table:",
        this.table.getSQL(),
        "\nError detail:",
        error instanceof Error ? error.message : String(error)
      );
      return undefined;
    }
  }
  //WARNING: Chatgpt me tiro veinte cosas destintas para hacer esto y al final le clave dos any al selector y listo
  async read_by_one(
    conditon: SQL<unknown>,
    selector?: any
  ): Promise<InferSelectModel<T> | undefined> {
    try {
      const [t] = (await this.db
        .select(selector as any)
        .from(this.table)
        .where(conditon)
        .limit(1)) as [InferSelectModel<T>];

      return t;
    } catch (error: unknown) {
      console.error(
        "Failed to find the register with condition:",
        conditon,
        "Error:",
        error instanceof Error ? error.message : String(error)
      );
      // Log the full error for debugging
      if (error instanceof Error && error.stack) {
        console.error("Stack trace:", error.stack);
      }
      console.error("Full error object:", error);
      return undefined;
    }
  }

  async read_all(
    selector?: any,
    condtition?: SQL<unknown>
  ): Promise<InferSelectModel<T>[] | undefined> {
    try {
      const t = (await this.db
        .select(selector as any)
        .from(this.table)
        .where(condtition)) as [InferSelectModel<T>];
      return t;
    } catch (error: unknown) {
      console.error(
        "Failed to find the registers on table:",
        this.table._.name,
        "Error:",
        error instanceof Error ? error.message : String(error)
      );
      return undefined;
    }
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
  //NOTE: Esto es de pajero y porque son las 4 am
  async read_by_id(id: Id, selector?: any) {
    return await this.read_by_one(eq(this.table.id, id), selector);
  }

  async search(
    query: string,
    fields: (keyof T["_"]["columns"])[]
  ): Promise<InferSelectModel<T>[] | undefined> {
    if (!query || fields.length === 0) {
      // si no hay query, devolvemos todo
      return await this.read_all();
    }

    try {
      // lista de condiciones con ILIKE
      const conditions: SQL[] = fields.map((field) =>
        ilike(this.table[field as string], `%${query}%`)
      );

      const results = (await this.db
        .select()
        .from(this.table)
        .where(or(...conditions))) as InferSelectModel<T>[];

      return results;
    } catch (error: unknown) {
      console.error(
        "Failed to search in table:",
        this.table._.name,
        "with query:",
        query,
        "on fields:",
        fields,
        "Error:",
        error instanceof Error ? error.message : String(error)
      );
      return undefined;
    }
  }
}

export default Repository;
