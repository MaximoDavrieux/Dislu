import "dotenv/config";
import InstitutionAllowedEmailController from "../../modules/institution_allowed_emails/institution_allowed_email_controller.js";
import { InstitutionAllowedEmailDTO } from "../../modules/institution_allowed_emails/models/institution_allowed_email.js";
import InstitutionController from "../../modules/institution/institution_controller.js";

const institution_allowed_email_controller =
  new InstitutionAllowedEmailController();
const institution_controller = new InstitutionController();

async function main() {
  const institution_allowed_email_dto: InstitutionAllowedEmailDTO = {
    institution_id: (
      await institution_controller.read_by_name("Universidad de Buenos Aires")
    ).id,
    allowed_email: "nicogar@gmail.com",
  };

  add_allowed_user(institution_allowed_email_dto);
}

async function add_allowed_user(
  institution_allowed_email_dto: InstitutionAllowedEmailDTO
) {
  const institution_allowed_email_id =
    await institution_allowed_email_controller.create(
      institution_allowed_email_dto
    );
  console.log(
    "La institucion agrego al usuario a la lista de parmitidos el id: %s",
    institution_allowed_email_id
  );

  const institution_allowed_email =
    await institution_allowed_email_controller.read_by_id(
      institution_allowed_email_id
    );
  console.log(institution_allowed_email);
}

main();
