import { users_table } from "../../persistence/schema";
import Repository from "../shared/repository";
import User from "./models/user";

class UserRepository extends Repository<User> {
  table = users_table; //Acá lo obligo a poner el table asignandolo como un atributo abstracto en Repository
  //Esto ya toma el CRUD del repository
  //Repositry recibe como parametro Course (parametro de tipo)
}

export default UserRepository;
