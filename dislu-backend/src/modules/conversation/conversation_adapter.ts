import { Router, Response, Request } from "express";
import { Id } from "../shared/utils/types.js";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { StatusCodes } from "http-status-codes";
import { return_http_error } from "../shared/error/http_error.js";
import ConversationController from "./conversation_controller.js";
import { verifyJWT } from "../../utils/jwt-utils.js";

const router = Router();
const conversation_controller = new ConversationController();

router.post("/list", async (req: TypedRequestBody<Id>, res: Response) => {
  try {
    const roadmap_id = req.body;
    const user_id: Id = req.jwt_payload!.userId;

    const conversation = await conversation_controller.list(
      roadmap_id,
      user_id
    );

    res.status(StatusCodes.CREATED).json(conversation);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get(
  "/questions/:id",
  async (req: TypedRequestBody<Request>, res: Response) => {
    try {
      const user_id: Id = req.jwt_payload!.userId;
      //const user_id: Id = verifyJWT(req, res);
      const conversation_id: Id = req.body.params.id;
      //TODO: Validar que el conversationen le pertenezca al usuario
      const questions =
        await conversation_controller.get_conversation_questions(
          conversation_id
        );

      res.status(StatusCodes.OK).json(questions);
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

export default router;
