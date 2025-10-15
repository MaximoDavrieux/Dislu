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
import RoadmapController from "../roadmap/roadmap_controller.js";
import { Message } from "../message/models/message.js";

const router = Router();
const conversation_controller = new ConversationController();
const user_x_course_controller = new UserXCourseController();
const roadmap_controller = new RoadmapController();

router.post(
  "/create",
  async (req: TypedRequestBody<CreateConversationDTO>, res: Response) => {
    try {
      console.log("Creando conversacion");
      const create_conversation_dto = req.body;

      const user_id: Id = req.jwt_payload!.userId;

      //NOTE: >:| Los voy a matar por hacer esto asi de horrible no tengo y no voy a buscar el dato del student id.
      //atte: Reynosa los hubiera cagado a pedos

      /*
      const user = await user_x_course_controller.read_by_id(
        create_conversation_dto.user_id
      );*/

      //NOTE: Validen que exista el usuario para el curso donde esta el roadmap mas facil
      //Si bardeo mucho es porque es tarde :-D
      /*
            if (user_id !== user.user_id) {
              throw new HTTPError(
                StatusCodes.FORBIDDEN,
                "Requester user id and payload user id aren't the same"
              );
            }
            */

      const student_id = await user_x_course_controller.read_by_user_id(user_id);

      const conversation_to_create: CreateConversationDTO = {
        //NOTE: Encima le pusiste user_id cuando estas referenciando el student id
        //>:|
        user_id: student_id.id,
        roadmap_id: create_conversation_dto.roadmap_id
      }

      const conversation_id = await conversation_controller.create(
        conversation_to_create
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
      console.log(send_message_dto.message);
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

router.get(
  "/chat/roadmap/:roadmap_id/",

  async (req: TypedRequestBody<any>, res: Response) => {
    try {
      const user_id: Id = req.jwt_payload!.userId;
      const student_id = await user_x_course_controller.read_by_user_id(user_id);
      const roadmap_id: Id = req.params.roadmap_id;
      console.log("Searching roadmap conversations");
      if (!roadmap_controller.read_by_id(roadmap_id)) throw new HTTPError(
        StatusCodes.NOT_FOUND,
        "The roadmap id doesn't exist"
      );
      const user_conversations = await conversation_controller
        .getRoadmapConversations(student_id.id, roadmap_id);

      console.log(user_conversations)


      res.status(StatusCodes.CREATED).json({ user_conversations });
    } catch (error: unknown) {
      return_http_error(res, error);
    }

  }
)


router.get(
  "/chat/:conversation_id/messages",
  async (req: TypedRequestBody<any>, res: Response) => {

    try {
      const user_id: Id = req.jwt_payload!.userId;
      const student = await user_x_course_controller.read_by_user_id(user_id);
      const conversation_id: Id = req.params.conversation_id;
      const conversation = await conversation_controller.read_by_id(conversation_id);
      if (student.id != conversation.user_id) throw new HTTPError(
        StatusCodes.FORBIDDEN,
        "You are not allowed to see this conversation"
      );

      const messages: Message[] = await conversation_controller.read_messages(conversation_id);

      res.status(StatusCodes.OK).json({ messages });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
)

export default router;
