import { Router, Response, Request } from "express";
import { Id } from "../shared/utils/types.js";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { StatusCodes } from "http-status-codes";
import { HTTPError, return_http_error } from "../shared/error/http_error.js";
import ConversationController from "./conversation_controller.js";
import { verifyJWT } from "../../utils/jwt-utils.js";
import { CreateConversationDTO } from "./models/conversation.js";
import UserXCourseController from "../user_x_course/user_x_course_controller.js";
import SendMessageDTO from "./models/send_message_dto.js";

const router = Router();
const conversation_controller = new ConversationController();
const user_x_course_controller = new UserXCourseController();

router.post(
  "/create",
  async (req: TypedRequestBody<CreateConversationDTO>, res: Response) => {
    try {
      const create_conversation_dto = req.body;

      const user_id: Id = req.jwt_payload!.userId;

      const user = await user_x_course_controller.read_by_id(
        create_conversation_dto.user_id
      );

      if (user_id !== user.user_id) {
        throw new HTTPError(
          StatusCodes.FORBIDDEN,
          "Requester user id and payload user id aren't the same"
        );
      }

      const conversation_id = await conversation_controller.create(
        create_conversation_dto
      );

      res.status(StatusCodes.CREATED).json({ id: conversation_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.post(
  "/chat",
  async (req: TypedRequestBody<SendMessageDTO>, res: Response) => {
    try {
      const send_message_dto = req.body;
      const user_id: Id = req.jwt_payload!.userId;

      //Podría hacer que esto lo haga con una sola query para ser más eficiente
      const conversation = await conversation_controller.read_by_id(
        send_message_dto.conversation_id
      );

      const user = await user_x_course_controller.read_by_id(
        conversation.user_id
      );
      //---------------------------------------------------------------------------

      if (user_id !== user.user_id) {
        throw new HTTPError(
          StatusCodes.FORBIDDEN,
          "Requester user id and payload user id aren't the same"
        );
      }

      const response_message = await conversation_controller.send_message(
        send_message_dto
      );

      res.status(StatusCodes.CREATED).json({ body: response_message });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

export default router;
