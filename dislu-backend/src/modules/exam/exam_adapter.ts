import { Router, Response } from "express";
import { Id } from "../shared/utils/types.js";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { StatusCodes } from "http-status-codes";
import { return_http_error } from "../shared/error/http_error.js";
import ExamController from "./exam_controller.js";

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

export default router;
