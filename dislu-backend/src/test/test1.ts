import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import {CreateInstitutionDTO} from "../modules/institution/models/institution";
import { create_institution } from "./institution/crear_instituciones.js";
import {InstitutionAllowedEmailDTO} from "../modules/institution_allowed_emails/models/institution_allowed_email";
import InstitutionController from "../modules/institution/institution_controller";
import {add_allowed_user} from "./user/agregar_usuarios_permitidos";
import {CreateUserDTO, User} from "../modules/user/models/user";
import {create_user} from "./user/crear_usuario";
import {HTTPError} from "../modules/shared/error/http_error";
import {ReasonPhrases, StatusCodes} from "http-status-codes";
import {users_table} from "../persistence/drizzle_orm/schema";
import {eq} from "drizzle-orm";
import UserController from "../modules/user/user_controller";
import UserRepository from "../modules/user/user_repository";

const db = drizzle(process.env.DB_URL!);

const institution_controller = new InstitutionController();
const user_controller = new UserController();

const user1: User = {
    name: "Maximo",
    surname: "Davrieux",
    email: "mdavrieux@frba.utn.edu.ar",
    institution_id: "",
    password: "qwerty",
    id: "",
    created_at: undefined,
    modified_at: undefined,
    is_admin: false,
    banned: false,
    profile_picture: "",
};
export default user1;

async function main() {

    console.log("\n\n\n\nCreacion de las instituciones\n\n\n\n");

    const create_institution_custom_domain_dto: CreateInstitutionDTO = {
        name: "Universidad Tecnologica Nacional",
        domain: "frba.utn.edu.ar",
    };
    await create_institution(create_institution_custom_domain_dto );

    const create_institution_no_domain_dto: CreateInstitutionDTO = {
        name: "Universidad de Buenos Aires",
    };
    await create_institution(create_institution_no_domain_dto);

    user1.institution_id = (await institution_controller.read_by_name("Universidad Tecnologica Nacional")).id;

    console.log("\n\n\n\nSe agrega el usuario a la lista de permitidos de la UBA\n\n\n\n");

    const institution_allowed_email_dto: InstitutionAllowedEmailDTO = {institution_id: (await institution_controller.read_by_name("Universidad de Buenos Aires")).id, allowed_email: "nicogar@gmail.com",};

    await add_allowed_user(institution_allowed_email_dto);

    console.log("\n\n\n\nSe crean los usuarios\n\n\n\n");

    const create_user_dto1: CreateUserDTO = {
        name: user1.name,
        surname: user1.surname,
        email: user1.email,
        institution_id: user1.institution_id,
        password: user1.password,
    };
    user1.id = await create_user(create_user_dto1);

    const create_user_dto2: CreateUserDTO = {
        name: "Nicolas",
        surname: "Garcia",
        email: "nicogar@gmail.com",
        institution_id: (
            await institution_controller.read_by_name("Universidad de Buenos Aires")
        ).id,
        password: "qwerty",
    };
    await create_user(create_user_dto2);

    console.log("\n\n\n\nSe modifica un usuario\n\n\n\n");

    var name = "Jose";
    var surname = "Luis";
    var email = "mfabbiani@frba.utn.edu.ar";

    var user_id = user1.id;
    var id_req = user1.id;

    var user = await user_controller.read_by_id(user_id);
    var user_req = await user_controller.read_by_id(id_req);

    if (id_req !== user_id && !user_req.is_admin) {
        throw new HTTPError(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN);
    }

    var updated_data: Partial<User> = { name : name, surname: surname };

    if (user_req.is_admin) {
        updated_data.email = email;
    }

    await db.update(users_table).set(updated_data).where(eq(users_table.id, user_id));

    var updated_user : User = await user_controller.read_by_id(user_id);

    console.log(updated_user);
}
main();
