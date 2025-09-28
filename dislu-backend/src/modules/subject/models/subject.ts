import { subject_table } from "../../../persistence/drizzle_orm/schema.js";
import { InferInsertModel, InferSelectModel } from "drizzle-orm";

export type Subject = InferSelectModel<typeof subject_table>;
export type CreateSubjectDTO = InferInsertModel<typeof subject_table>;
