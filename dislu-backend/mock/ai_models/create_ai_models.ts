import ModelController from "../../src/modules/model/model_controller.js";
import { CreateModelDTO } from "../../src/modules/model/models/model.js";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { join, dirname } from "path";
import { param } from "drizzle-orm";

const model_controller = new ModelController();
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const prompts_folder = join(__dirname, "prompts");

function read_prompt(name: string): string {
  try {
    const prompts_path = join(prompts_folder, name + ".txt");
    const system_prompt = readFileSync(prompts_path, "utf-8");
    return system_prompt;
  } catch {
    return "";
  }
}

/*<<<<<<< HEAD
async function create(name, model, description, temp, topP): Promise<void> {
=======*/
async function create(
  name: string,
  model: string,
  description: string,
  parameters: object
): Promise<void> {
  //>>>>>>> dev
  const create_model_dto: CreateModelDTO = {
    name: name,
    model: model,
    description: description,
    //temperature: temp,
    //topP: topP,
    system_prompt: read_prompt(name),
    system_prompt_agg: read_prompt(name + "_agg"),
  };
  await model_controller.create(create_model_dto);
  console.log("Created AI Model : " + name);
}

/*
const params = {
  param1: "Prompt del param 1 blabal {$}",
  param2: "Prompt del param 2 blabal {$}"
};
*/

async function create_generate_subjects(): Promise<void> {
  const params = {};

  await create(
    "generate_subjects",
    /*<<<<<<< HEAD
        "gemini-2.5-pro",
        "Promp que crea los temas",
          0.3,
          0.8
    =======*/
    "gemini-2.5-flash-lite",
    "Promp que crea los temas",
    params
    //>>>>>>> dev
  );
}

async function create_generate_questions(): Promise<void> {
  const params = {};

  await create(
    "generate_questions",
    /*<<<<<<< HEAD
        "gemini-2.5-pro",
        "Promp que crea las preguntas",
          0.5,
          0.8
    =======*/
    "gemini-2.5-flash-lite",
    "Promp que crea las preguntas",
    params
    //>>>>>>> dev
  );
}

async function create_generate_evaluation(): Promise<void> {
  const params = {
    exam_questions: "Estas son las preguntas y respuestas: {$}",
    last_learnign_progress: "El estudiante fue evaluado según este perfil: {$}",
  };

  await create(
    "generate_evaluation",
    /*<<<<<<< HEAD
        "gemini-2.5-pro",
        "Promp que evalúa las respuestas",
          0.3,
          0.8
    =======*/
    "gemini-2.5-flash-lite",
    "Promp que evalúa las respuestas",
    params
  );
}

async function create_generate_learning_progress(): Promise<void> {
  const params = {};

  await create(
    "generate_learning_progress",
    "gemini-2.5-flash-lite",
    "Promp que evalúa el progreso del estudiante",
    params
    //>>>>>>> dev
  );
}

async function create_tutor(): Promise<void> {
  const params = {};

  await create("tutor", "gemini-2.5-flash-lite", "tutor", params);
}

async function main(): Promise<void> {
  await create_generate_subjects();
  await create_generate_questions();
  await create_generate_evaluation();
  await create_generate_learning_progress();
  await create_tutor();
}

export default main;
