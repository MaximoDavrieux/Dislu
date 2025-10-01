import { Router, Response, Request } from "express";
import { Id } from "../shared/utils/types.js";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { StatusCodes } from "http-status-codes";
import { return_http_error } from "../shared/error/http_error.js";
import ExamController from "./exam_controller.js";
import { verifyJWT } from "../../utils/jwt-utils.js";

const router = Router();
const exam_controller = new ExamController();

router.post("/read_by_id", async (req: TypedRequestBody<Id>, res: Response) => {
  try {
    const exam_id = req.body;
    const user_id: Id = req.jwt_payload!.userId;

    const exam = await exam_controller.read_by_id(exam_id);

    //Validar que sea el mismo usuario o que sea un profe del mismo curso

    res.status(StatusCodes.CREATED).json(exam);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get(
  "/questions/:id",
  async (req: TypedRequestBody<Request>, res: Response) => {
    try {
      Request;
      const user_id: Id = req.jwt_payload!.userId;
      //const user_id: Id = verifyJWT(req, res);
      const exam_id: Id = req.body.params.id;
      //TODO: Validar que el examen le pertenezca al usuario
      const questions = await exam_controller.get_exam_questions(exam_id);

      res.status(StatusCodes.OK).json(questions);
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

export default router;
