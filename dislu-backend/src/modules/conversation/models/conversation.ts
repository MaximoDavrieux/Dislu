import { conversation_table } from "../../../persistence/drizzle_orm/schema.js";
import { InferInsertModel, InferSelectModel } from "drizzle-orm";

export type Conversation = InferSelectModel<typeof conversation_table>;
export type CreateConversationDTO = InferInsertModel<typeof conversation_table>;
