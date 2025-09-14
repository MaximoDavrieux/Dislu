import { study_material_table } from "../../../persistence/drizzle_orm/schema.js";
import { InferInsertModel, InferSelectModel } from "drizzle-orm";

export type StudyMaterial = InferSelectModel<typeof study_material_table>;
export type CreateStudyMaterialDTO = InferInsertModel<
  typeof study_material_table
>;
