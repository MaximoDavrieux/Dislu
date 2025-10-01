import { StatusCodes, ReasonPhrases } from "http-status-codes";
import { HTTPError } from "../shared/error/http_error.js";
import { Id } from "../shared/utils/types.js";
import ConversationRepository from "./conversation_repository.js";
import { Conversation, CreateConversationDTO } from "./models/conversation.js";
import UserXCourseController from "../user_x_course/user_x_course_controller.js";

import { role_enum } from "../../persistence/drizzle_orm/schema.js";

class ConversationController {
  repository: ConversationRepository;
  user_x_course_controller: UserXCourseController;

  constructor() {
    this.repository = new ConversationRepository();
    this.user_x_course_controller = new UserXCourseController();
  }

  public async create(
    create_conversation_dto: CreateConversationDTO
  ): Promise<Id> {
    const user = await this.user_x_course_controller.read_by_id(
      create_conversation_dto.user_id
    );

    if (user.role !== "STUDENT") {
      throw new HTTPError(StatusCodes.FORBIDDEN, "User is not an student.");
    }

    const new_conversation_id = await this.repository.create(
      create_conversation_dto
    );

    if (!new_conversation_id) {
      throw new HTTPError(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT);
    }

    return new_conversation_id;
  }

  public async list(roadmap_id: Id): Promise<Array<Conversation> | undefined> {
    return await this.repository.list(roadmap_id);
  }
  public async read_full_conversation(id: Id) {}
}

export default ConversationController;
