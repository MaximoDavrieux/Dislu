import { and, eq } from "drizzle-orm";
import { users_table } from "../../persistence/drizzle_orm/schema.js";
import Repository from "../shared/repository.js";
import { User } from "./models/user.js";
import {Id} from "../shared/utils/types.js";

class UserRepository extends Repository<typeof users_table> {
  table = users_table; //Acá lo obligo a poner el table asignandolo como un atributo abstracto en Repository
  //Esto ya toma el CRUD del repository
  //Repositry recibe como parametro Course (parametro de tipo)

  public async login(email: string, password: string): Promise<User> {
    const [result] = await this.db
      .select()
      .from(this.table)
      .where(
        and(eq(users_table.email, email), eq(users_table.password, password))
      )
      .limit(1);

    return result;
  }

  public async modify_user(updated_data : Partial<User>, user_id : Id){
    await this.db.update(users_table).set(updated_data).where(eq(users_table.id, user_id));
  }
}

export default UserRepository;
