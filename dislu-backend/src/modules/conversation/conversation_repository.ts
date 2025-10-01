import { eq } from "drizzle-orm";
import { conversation_table } from "../../persistence/drizzle_orm/schema.js";
import Repository from "../shared/repository.js";
import { Id } from "../shared/utils/types.js";
import { Conversation } from "./models/conversation.js";

class ConversationRepository extends Repository<typeof conversation_table> {
  table = conversation_table; //Acá lo obligo a poner el table asignandolo como un atributo abstracto en Repository
  //Esto ya toma el CRUD del repository
  //Repositry recibe como parametro Course (parametro de tipo)

  async list(roadmap_id: Id): Promise<Array<Conversation> | undefined> {
    const converation_lists = await this.db
      .select()
      .from(this.table)
      .where(eq(this.table.roadmap_id, roadmap_id));

    return converation_lists;
  }
}

export default ConversationRepository;
