import { Router, Response } from "express";
import { Id } from "../shared/utils/types.js";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { StatusCodes } from "http-status-codes";
import { return_http_error } from "../shared/error/http_error.js";
import StudentXSubjectController from "./student_x_subject__controller.js";

const router = Router();
const student_x_subject_controller = new StudentXSubjectController();

router.post("/read_by_id", async (req: TypedRequestBody<Id>, res: Response) => {
  try {
    const student_x_subject_id = req.body;
    const user_id: Id = req.jwt_payload!.userId;

    const student_x_subject = await student_x_subject_controller.read_by_id(
      student_x_subject_id
    );

    res.status(StatusCodes.CREATED).json(student_x_subject);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

export default router;
