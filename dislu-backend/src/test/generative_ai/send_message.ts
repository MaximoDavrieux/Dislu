import { HarmBlockThreshold, HarmCategory } from "@google/genai";
import GenerativeAI from "../../generative/generative_ai.js";
import { GenerateContentParams } from "../../generative/models/generate_params.js";
import { main as createCorpus } from "../rag_client/create_corpus.js";

async function main() {
  const genetative_ai = new GenerativeAI();

  const corpus_name = await createCorpus();
  const req: GenerateContentParams = {
    corpus: corpus_name.split("/").pop()!,
    model: "gemini-2.5-flash-lite",
    user_prompt:
      "Mencioname 5 diferentes temas con su descripcion en formato JSON.",
    system_prompt:
      "Utilizando tu base de conocimientos, vas a repsonder las preguntas del usuario.",
    safety_settings: [
      {
        category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
        threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
        threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
        threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_HARASSMENT,
        threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
      },
    ],
  };

  const response = await genetative_ai.send_message(req);
  console.log(response);
}

main();
