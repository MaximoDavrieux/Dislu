import ModelController from "../../modules/model/model_controller.js";
import { UpdateModelDTO } from "../../modules/model/models/model.js";

const model_controller = new ModelController();

async function main() {
  const params: UpdateModelDTO = {
    //model:"",
    system_prompt:
      "Devolveme un JSON formado con el nombre y la descripción de los distintos temas que encontraste en el prompt. Va a tener el formate [{name, description}}",
    //system_prompt_agg:"",
  };
  const res = await model_controller.update_by_name(
    "generate_subjects",
    params
  );
  console.log(res);
}

main();
