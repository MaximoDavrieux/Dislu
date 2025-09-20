import { Id } from "../../shared/utils/types.js";

export interface UserDataRequestDTO {
  user_id: Id;
}

export interface UserDataResponseDTO {
  id: Id;
  institution_id: Id;
  name: string;
  surname: string;
  email: string;

}
