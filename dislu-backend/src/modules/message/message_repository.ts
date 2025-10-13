import { asc, eq } from "drizzle-orm";
import { message_table } from "../../persistence/drizzle_orm/schema.js";
import Repository from "../shared/repository.js";
//import { Message } from "./models/message.js";
//import { Id } from "../shared/utils/types.js";

class MessageRepository extends Repository<typeof message_table> {
  table = message_table; //Acá lo obligo a poner el table asignandolo como un atributo abstracto en Repository
  //Esto ya toma el CRUD del repository
  //Repositry recibe como parametro Course (parametro de tipo)
  /*
  public async read_from_conversation(
    conversation_id: Id
  ): Promise<Array<Message>> {
    const t = await this.db
      .select()
      .from(this.table)
      .where(eq(this.table.conversation_id, conversation_id))
      .orderBy(asc(this.table.created_at));
    return t;
  }*/
}

export default MessageRepository;
