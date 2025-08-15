import { institution_table } from "../../../persistence/drizzle_orm/schema.js";
import { InferInsertModel, InferSelectModel } from "drizzle-orm";

export type Institution = InferSelectModel<typeof institution_table>;
export type CreateInstitutionDTO = InferInsertModel<typeof institution_table>;
