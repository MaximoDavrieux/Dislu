import { and, eq } from "drizzle-orm";
import { users_table } from "../../persistence/schema.js";
import Repository from "../shared/repository.js";
import { Id } from "../shared/utils/types.js";
import User from "./models/user.js";

class UserRepository extends Repository<User> {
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
}

export default UserRepository;
