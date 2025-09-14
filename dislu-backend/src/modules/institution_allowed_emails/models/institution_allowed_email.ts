import {institution_allowed_email_table, users_table} from "../../../persistence/drizzle_orm/schema.js";
import { InferInsertModel, InferSelectModel } from "drizzle-orm";

export type InstitutionAllowedEmail = InferSelectModel<typeof institution_allowed_email_table>;
export type InstitutionAllowedEmailDTO = InferInsertModel<typeof institution_allowed_email_table>;
