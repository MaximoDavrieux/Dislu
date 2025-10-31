import { conversation_table } from "../../persistence/drizzle_orm/schema.js";
import Repository from "../shared/repository.js";

class ConversationRepository extends Repository<typeof conversation_table> {
  table = conversation_table; //Acá lo obligo a poner el table asignandolo como un atributo abstracto en Repository
  //Esto ya toma el CRUD del repository
  //Repositry recibe como parametro Course (parametro de tipo)
}

export default ConversationRepository;
