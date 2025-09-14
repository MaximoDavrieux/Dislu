import "dotenv/config";
import { CreateUserDTO, User } from "../../modules/user/models/user.js";
import UserController from "../../modules/user/user_controller.js";
import { Id } from "../../modules/shared/utils/types.js";
import InstitutionController from "../../modules/institution/institution_controller.js";
import { Institution } from "../../modules/institution/models/institution.js";
import { HTTPError } from "../../modules/shared/error/http_error.js";
import InstitutionAllowedEmailsController from "../../modules/institution_allowed_emails/institution_allowed_email_controller.js";

const user_controller = new UserController();
const institution_controller = new InstitutionController();
const institution_allowed_email_controller =
  new InstitutionAllowedEmailsController();

async function main() {
  const create_user_dto1: CreateUserDTO = {
    name: "Maximo",
    surname: "Davrieux",
    email: "mdavrieux@frba.utn.edu.ar",
    institution_id: (
      await institution_controller.read_by_name(
        "Universidad Tecnologica Nacional"
      )
    ).id,
    password: "qwerty",
  };
  await create_user(create_user_dto1);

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

  const create_user_dto3: CreateUserDTO = {
    name: "Ciro",
    surname: "Fernandez",
    email: "ciroferna@gmail.com",
    institution_id: (
      await institution_controller.read_by_name("Universidad de Buenos Aires")
    ).id,
    password: "qwerty",
  };
  await create_user(create_user_dto3);

  const create_user_dto4: CreateUserDTO = {
    name: "Gustavo",
    surname: "Di Peppe",
    email: "gdipeppe@uba.edu.ar",
    institution_id: (
      await institution_controller.read_by_name("Universidad de Buenos Aires")
    ).id,
    password: "qwerty",
  };
  await create_user(create_user_dto4);
}

async function create_user(create_user_dto: CreateUserDTO) {
  const user_institution: Institution = await institution_controller.read_by_id(
    create_user_dto.institution_id
  );

  if (user_institution.domain != null) {
    if (user_institution.domain != create_user_dto.email.split("@")[1]) {
      console.log(
        "El dominio del email no coincide con el de la institucion ingresada"
      );
      throw new HTTPError(
        403,
        "El dominio del email ingresado no coincide con el de la institución"
      );
    } else {
      console.log("El dominio del email se ha validado correctamente");
    }
  } else {
    await institution_allowed_email_controller.read_by_email(
      create_user_dto.email
    );
  }

  const user_id: Id = await user_controller.create(create_user_dto);

  console.log("El usuario se ha creado correctamente con el id: %s", user_id);

  const user: User = await user_controller.read_by_id(user_id);

  console.log(user);
}
main();
