import { learning_progress_table } from "../../../persistence/drizzle_orm/schema.js";
import { InferInsertModel, InferSelectModel } from "drizzle-orm";

export type LearningProgress = InferSelectModel<typeof learning_progress_table>;
export type CreateLearningProgressDTO = InferInsertModel<
  typeof learning_progress_table
>;
