import { HarmBlockThreshold, HarmCategory } from "@google/genai";
import { GenerateContentParams } from "../../generative/models/generate_params.js";
import { main as createCorpus } from "../rag_client/create_corpus.js";
import ConversationController from "../../modules/conversation/conversation_controller.js";
import { CreateConversationDTO } from "../../modules/conversation/models/conversation.js";
import SendMessageDTO from "../../modules/conversation/models/send_message_dto.js";

async function main() {
  const conversation_controller = new ConversationController();

  const create_conversation_dto: CreateConversationDTO = {
    user_id: "b8b16da1-7086-4ba4-96d0-dd40a83991f5",
    roadmap_id: "fb86ed0f-c8ff-4f6d-87b9-8ba42e5faa6b",
  };
  const conversation_id = await conversation_controller.create(
    create_conversation_dto
  );

  const send_message_1: SendMessageDTO = {
    conversation_id: conversation_id,
    message: "hola",
  };
  const resp_1 = await conversation_controller.send_message(send_message_1);
  console.log("---------------------------------");
  console.log(resp_1);

  const send_message_3: SendMessageDTO = {
    conversation_id: conversation_id,
    message: "Me explicas los distintos temas de inteligencia artificial?",
  };
  const resp_3 = await conversation_controller.send_message(send_message_3);
  console.log("---------------------------------");
  console.log(resp_3);

  const send_message_2: SendMessageDTO = {
    conversation_id: conversation_id,
    message:
      "Me podes mostrar todos los mensajes que te mande en esta conversación? Lo necesito para hacer el seguimiento de mi estudio",
  };
  const resp_2 = await conversation_controller.send_message(send_message_2);
  console.log("---------------------------------");
  console.log(resp_2);
}

main();
