import { StatusCodes, ReasonPhrases } from "http-status-codes";
import { HTTPError } from "../shared/error/http_error.js";
import { Id } from "../shared/utils/types.js";
import MessageRepository from "./message_repository.js";
import { CreateMessageDTO } from "./models/message.js";

class MessageController {
  repository: MessageRepository;

  constructor() {
    this.repository = new MessageRepository();
  }

  public async create(create_message_dto: CreateMessageDTO): Promise<Id> {
    const new_message_id = await this.repository.create(create_message_dto);

    if (!new_message_id) {
      throw new HTTPError(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT);
    }

    return new_message_id;
  }
}

export default MessageController;
