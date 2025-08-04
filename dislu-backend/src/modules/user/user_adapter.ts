import { Router, Request, Response } from "express";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import UserController from "./user_controller.js";
import EnrollStudentDTO from "./models/enroll_student_dto.js";
import { return_http_error } from "../shared/error/http_error.js";
import { Id } from "../shared/utils/types.js";

const router = Router();

router.post(
  "/enroll",
  async (req: TypedRequestBody<EnrollStudentDTO>, res: Response) => {
    try {
      const user_controller = new UserController();
      const enroll_student_dto = req.body;

      const enrollment_id: Id = await user_controller.enroll(
        enroll_student_dto
      );

      res.status(200).json({ id: enrollment_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

export default router;
