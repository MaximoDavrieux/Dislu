import { message_table } from "../../persistence/drizzle_orm/schema.js";
import Repository from "../shared/repository.js";

class MessageRepository extends Repository<typeof message_table> {
  table = message_table; //Acá lo obligo a poner el table asignandolo como un atributo abstracto en Repository
  //Esto ya toma el CRUD del repository
  //Repositry recibe como parametro Course (parametro de tipo)
}

export default MessageRepository;
