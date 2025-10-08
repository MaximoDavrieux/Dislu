import ModelController from "../../src/modules/model/model_controller.js";
import { CreateModelDTO } from "../../src/modules/model/models/model.js";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { join, dirname } from "path";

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

async function create(name, model, description, temp, topP): Promise<void> {
  const create_model_dto: CreateModelDTO = {
    name: name,
    model: model,
    description: description,
    temperature: temp,
    topP: topP,
    system_prompt: read_prompt(name),
    system_prompt_agg: read_prompt(name + "_agg"),
  };
  await model_controller.create(create_model_dto);
  console.log("Created AI Model : " + name);
}

async function create_generate_subjects(): Promise<void> {
  await create(
    "generate_subjects",
    "gemini-2.5-pro",
    "Promp que crea los temas",
      0.3,
      0.8
  );
}

async function create_generate_questions(): Promise<void> {
  await create(
    "generate_questions",
    "gemini-2.5-pro",
    "Promp que crea las preguntas",
      0.5,
      0.8
  );
}

async function create_generate_evaluation(): Promise<void> {
  await create(
    "generate_evaluation",
    "gemini-2.5-pro",
    "Promp que evalúa las respuestas",
      0.3,
      0.8
  );
}

async function main(): Promise<void> {
  await create_generate_subjects();
  await create_generate_questions();
  await create_generate_evaluation();
}

export default main;
