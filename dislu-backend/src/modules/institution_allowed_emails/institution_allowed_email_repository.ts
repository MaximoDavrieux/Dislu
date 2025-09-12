import {and, eq, InferSelectModel} from "drizzle-orm";
import { institution_allowed_email_table } from "../../persistence/drizzle_orm/schema.js";
import Repository from "../shared/repository.js";
import { InstitutionAllowedEmail } from "./models/institution_allowed_email.js";
import {Id} from "../shared/utils/types";

class InstitutionAllowedEmailRepository extends Repository<typeof institution_allowed_email_table> {
    table = institution_allowed_email_table;


    async read_by_email(email: string): Promise<InstitutionAllowedEmail> {
        const [t] = await this.db
            .select()
            .from(this.table)
            .where(eq(this.table.allowed_email, email));

        return t;
    }
}

export default InstitutionAllowedEmailRepository;
