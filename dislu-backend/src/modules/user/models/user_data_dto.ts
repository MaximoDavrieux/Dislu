import { InferSelectViewModel } from "drizzle-orm";
import { Id } from "../../shared/utils/types.js";
import { user_data_view } from "../../../persistence/drizzle_orm/schema.js";

export interface UserDataRequestDTO {
  user_id: Id;
}
/*
export interface UserDataResponseDTO {
  id: Id;
  institution_id: Id;
  name: string;
  surname: string;
  email: string;

}*/

export type UserDataResponseDTO = InferSelectViewModel<typeof user_data_view>
