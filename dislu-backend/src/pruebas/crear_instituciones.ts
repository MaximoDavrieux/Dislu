import "dotenv/config";
import InstitutionController from ".././modules/institution/institution_controller.js";
import {
    CreateInstitutionDTO,
} from ".././modules/institution/models/institution.js";

const institution_controller = new InstitutionController();

async function main() {
    const create_institution_custom_domain_dto : CreateInstitutionDTO = {
        name: "Universidad Tecnologica Nacional",
        domain: "frba.utn.edu.ar"
    };

    const create_institution_no_domain_dto : CreateInstitutionDTO = {
        name: "Universidad de Buenos Aires"
    };

    create_institution(create_institution_custom_domain_dto);
    create_institution(create_institution_no_domain_dto);

}

async function create_institution(create_institution_dto : CreateInstitutionDTO){

    const institution_id = await institution_controller.create(create_institution_dto);
    console.log("La institucion con dominio propio se ha creado correctamente bajo el id: %s", institution_id);

    const institution = await institution_controller.read_by_id(institution_id);
    console.log(institution);
}
main();