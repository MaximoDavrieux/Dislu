import { Router, Response } from "express";
import { Id } from "../shared/utils/types.js";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { StatusCodes } from "http-status-codes";
import { return_http_error } from "../shared/error/http_error.js";
import ExamQuestionController from "./exam_question_controller.js";

const router = Router();
const exam_question_controller = new ExamQuestionController();

router.post("/read_by_id", async (req: TypedRequestBody<Id>, res: Response) => {
  try {
    const exam_question_id = req.body;
    const user_id: Id = req.jwt_payload!.userId;

    const exam_question = await exam_question_controller.read_by_id(
      exam_question_id
    );

    res.status(StatusCodes.CREATED).json(exam_question);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

export default router;
