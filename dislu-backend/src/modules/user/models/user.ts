import { users_table } from "../../../persistence/schema.js";
import { InferInsertModel, InferSelectModel } from "drizzle-orm";

export type User = InferSelectModel<typeof users_table>;
export type CreateUserDTO = InferInsertModel<typeof users_table>;
