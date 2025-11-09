import { institution_table } from "../../../persistence/drizzle_orm/schema.js";
import { InferInsertModel, InferSelectModel } from "drizzle-orm";

export type Institution = InferSelectModel<typeof institution_table>;
export type CreateInstitutionDTO = InferInsertModel<typeof institution_table>;

export type UpdateInstitutionDTO = {
  id: string;
  name?: string;
  domain?: string;
  external_reference?: string;
};
