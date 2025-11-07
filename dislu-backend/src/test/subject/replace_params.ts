import { response } from "express";
import { Model } from "../../modules/model/models/model.js";
import { PromptParams } from "../../modules/shared/utils/prompt_params.js";
import SubjectController from "../../modules/subject/subject_controller.js";
import { main as createRoadmap } from "../roadmap/create_roadmap.js";
const subject_controller = new SubjectController();

//Podes crear el corpus con el test de Rag Client
async function main() {
  const prompt = `Tu tarea es evaluar el progreso del estudiante devolviendo únicamente un json con el siguiente formato:

    {
        completition_level: number;
        justification: string;
        need_to_reforce: string;
    }
    
    Donde:
     - completition_level: Va del 0 a 100 y representa el porcentaje de completitud del tema del material de estudio. Siempre mayor o igual al completition_level anterior, no podes sumarle más de 20 al anterior.
     - justification: justificación del completition_level otorgado.
     - need_to_reforce: Texto explicando que temas necesita reforzar el alumno y cuales son sus puntos debiles detectados.
    
    Información a evaluar:
    
    {{exam_questions}}
    
    {{last_learning_progress}}
    `;

  const prompt_variables = {
    exam_questions: "question {$}",
    last_learning_progress: "learning {$} progress",
  };

  const model: Model = {
    model: "",
    name: "",
    id: "",
    description: "",
    system_prompt: "",
    created_at: new Date(),
    modified_at: new Date(),
    prompt_variables: prompt_variables,
    system_prompt_agg: null,
    maxOutputTokens: null,
    temperature: null,
    topP: null,
    stopSequences: null,
    thinkingBudget: null,
    enabled: null,
  };

  //const repsonse = subject_controller.replace_params(prompt, model, params);

  //console.log(repsonse);
  //return repsonse;
}
main();
