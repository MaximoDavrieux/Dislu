import { StatusCodes, ReasonPhrases } from "http-status-codes";
import { HTTPError } from "../shared/error/http_error.js";
import { Id } from "../shared/utils/types.js";
import ConversationRepository from "./conversation_repository.js";
import { Conversation, CreateConversationDTO } from "./models/conversation.js";
import UserXCourseController from "../user_x_course/user_x_course_controller.js";

import GenerativeAI from "../../generative/generative_ai.js";
import ModelController from "../model/model_controller.js";
import MessageRepository from "../message/message_repository.js";
import { Message } from "../message/models/message.js";
import { GenerateChatParams } from "../../generative/models/generate_params.js";
import { HarmBlockThreshold, HarmCategory } from "@google/genai";
import RoadmapController from "../roadmap/roadmap_controller.js";
import SendMessageDTO from "./models/send_message_dto.js";
import { and, eq } from "drizzle-orm";

class ConversationController {
  repository: ConversationRepository;
  user_x_course_controller: UserXCourseController;
  generative: GenerativeAI;
  model_controller: ModelController;
  messages_repository: MessageRepository;
  roadmap_controller: RoadmapController;

  constructor() {
    this.repository = new ConversationRepository();
    this.user_x_course_controller = new UserXCourseController();
    this.generative = new GenerativeAI();
    this.model_controller = new ModelController();
    this.messages_repository = new MessageRepository();
    this.roadmap_controller = new RoadmapController();
  }

  public async create(
    create_conversation_dto: CreateConversationDTO
  ): Promise<Id> {
    const user = await this.user_x_course_controller.read_by_id(
      create_conversation_dto.user_id
    );

    /*
    if (user.role !== "STUDENT") {
      throw new HTTPError(StatusCodes.FORBIDDEN, "User is not an student.");
    }
    */

    const new_conversation_id = await this.repository.create(
      create_conversation_dto
    );

    if (!new_conversation_id) {
      throw new HTTPError(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT);
    }

    return new_conversation_id;
  }

  public async read_by_id(id: Id): Promise<Conversation> {
    const resp = await this.repository.read_by_id(id);

    if (!resp) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "Invalid conversation ID");
    }

    return resp;
  }

  public async read_messages(conversation_id: Id): Promise<Array<Message>> {
    const messages = await this.messages_repository.read_from_conversation(
      conversation_id
    );
    return messages;
  }

  public async getRoadmapConversations(user_id: Id, roadmap_id: Id): Promise<Conversation[]> {
    const conversations = await this.repository
      .read_all(undefined, and(
        eq(this.repository.table.user_id, user_id),
        eq(this.repository.table.roadmap_id, roadmap_id)
      ));
    if (!conversations) {
      throw new HTTPError(StatusCodes.NOT_FOUND,
        "The users doesnt have initialized any conversation for this roadmap"
      );
    };
    if (conversations.length == 0) {
      await this.create(
        {
          user_id,
          roadmap_id
        }
      );
      const new_conversation = await this.repository
        .read_all(undefined, and(
          eq(this.repository.table.user_id, user_id),
          eq(this.repository.table.roadmap_id, roadmap_id)
        ));
      if (!new_conversation)
        throw new HTTPError(StatusCodes.INTERNAL_SERVER_ERROR,
          "There was an error initialiazing the conversation with the tutor"
        );
      return new_conversation;
    }
    return conversations;
  }

  public async send_message(send_message_dto: SendMessageDTO): Promise<string> {
    const conversation = await this.read_by_id(
      send_message_dto.conversation_id
    );
    const messages = await this.read_messages(send_message_dto.conversation_id);
    const formated_messages = this.generative.format_messages(messages);
    const model = await this.model_controller.read_by_name("tutor");
    const roadmap = await this.roadmap_controller.read_by_id(
      conversation.roadmap_id
    );
    const corpus_id = roadmap.corpus_name!.split("/").pop();

    const config: GenerateChatParams = {
      conversation_id: send_message_dto.conversation_id,
      corpus: corpus_id!,
      model: model.model,
      system_prompt: model.system_prompt,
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
      contents: formated_messages,
      thinking_budget: model.thinkingBudget,
    };

    const response = await this.generative.send_chat(
      send_message_dto.message,
      config
    );

    await this.messages_repository.create({
      message: send_message_dto.message,
      conversation_id: conversation.id,
      conversation_actor: "user",
    });

    // Si la conversación no tiene título, usar el primer mensaje como título
      if (!conversation.title) {

          console.log("titulo a guardar: ", send_message_dto.message.slice(0, 100))
          await this.repository.update({
              ...conversation,
              title: send_message_dto.message.slice(0, 100),
          });
      }

    await this.messages_repository.create({
      message: response,
      conversation_id: conversation.id,
      conversation_actor: "model",
    });

    return response;
  }
}
export default ConversationController;
