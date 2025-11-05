import { and, eq } from "drizzle-orm";
import { user_data_view, users_table } from "../../persistence/drizzle_orm/schema.js";
import Repository from "../shared/repository.js";
import { User } from "./models/user.js";
import { Id } from "../shared/utils/types.js";
import { InstitutionAllowedEmail } from "../institution_allowed_emails/models/institution_allowed_email";

export type PublicUser = {
    id: string;
    name: string;
    surname: string;
    email: string;
    profile_picture: string | null;
};

class UserRepository extends Repository<typeof users_table> {
  table = users_table; //Acá lo obligo a poner el table asignandolo como un atributo abstracto en Repository
  views = { "user_data_view": user_data_view }
  //Esto ya toma el CRUD del repository
  //Repositry recibe como parametro Course (parametro de tipo)

  public async login(email: string, password: string): Promise<User> {
    const [result] = await this.db
      .select()
      .from(this.table)
      .where(
        and(eq(users_table.email, email), eq(users_table.password, password))
      )
      .limit(1) as User[];

    return result;
  }

  public async modify_user(updated_data: Partial<User>, user_id: Id) {
    await this.db.update(users_table).set(updated_data).where(eq(users_table.id, user_id));
  }

  public async data(user_id: Id) {
    const [data] = await this.db
      .select()
      .from(this.views.user_data_view)
      .where(
        eq(this.views.user_data_view.user_id, user_id)
      )
      .limit(1)
    return data;
  }

  async read_by_email(email: string): Promise<User> {
    const [t] = await this.db
      .select()
      .from(this.table)
      .where(eq(this.table.email, email));
    return t;
  }

    public async read_all_public(): Promise<PublicUser[]> {
        const users = await this.db
            .select({
                id: this.table.id,
                name: this.table.name,
                surname: this.table.surname,
                email: this.table.email,
                profile_picture: this.table.profile_picture,
            })
            .from(this.table);

        return users;
    }
}

export default UserRepository;
