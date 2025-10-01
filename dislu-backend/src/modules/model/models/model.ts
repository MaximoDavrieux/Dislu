import { model_table } from "../../../persistence/drizzle_orm/schema.js";
import { InferInsertModel, InferSelectModel } from "drizzle-orm";

export type Model = InferSelectModel<typeof model_table>;
export type CreateModelDTO = InferInsertModel<typeof model_table>;
export type UpdateModelDTO = Partial<CreateModelDTO>;
