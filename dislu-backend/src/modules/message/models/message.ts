import { message_table } from "../../../persistence/drizzle_orm/schema.js";
import { InferInsertModel, InferSelectModel } from "drizzle-orm";

export type Message = InferSelectModel<typeof message_table>;
export type CreateMessageDTO = InferInsertModel<typeof message_table>;
