import ModelController from "../../modules/model/model_controller.js";
import { CreateModelDTO } from "../../modules/model/models/model.js";

/*public async create(create_model_dto: CreateModelDTO): Promise<Id> {
    this.validate_attributes(create_model_dto);

    await this.repository.disable_models_by_name(create_model_dto.name);

    const new_model_id = await this.repository.create(create_model_dto);

    if (!new_model_id) {
      throw new HTTPError(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT);
    }

    return new_model_id;
  }

  */
const model_controller = new ModelController();
async function main() {
  const create_model_dto: CreateModelDTO = {
    name: "generate_subjects", //Las otras opciones son: "generate_questions", "generate_evaluation", "tutor"
    model: "gemini-2.5-flash-lite",
    description: "description",
    system_prompt:
      "Devolveme un JSON formado con el nombre y la descripción de los distintos temas que encontraste en el prompt. Va a tener el formate [{name, description}}",
    system_prompt_agg:
      "Vas a seguir las siguientes instrucciones del profesor: ",
  };
  const response = await model_controller.create(create_model_dto);
  console.log(response);
  return response;
}
main();
