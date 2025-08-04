import Params from "../../shared/models/params.js";
import UserParams from "./user_params.js";

class User {
  id?: number;
  name: string;
  surname: string;
  email: string;
  password: string;
  created_at?: Date;
  constructor({
    id,
    name,
    surname,
    email,
    password,
    created_at,
  }: Params<User>) {
    this.id = id;
    this.name = name;
    this.surname = surname;
    this.email = email;
    this.password = password;
    this.created_at = created_at;
  }
}

export default User;
