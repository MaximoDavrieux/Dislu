import { Router, Response } from "express";
import SubjectController from "./subject_controller.js";
import { Id } from "../shared/utils/types.js";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { StatusCodes } from "http-status-codes";
import { return_http_error } from "../shared/error/http_error.js";

const router = Router();
const subject_controller = new SubjectController();

router.post(
  "/generate_exam",
  async (req: TypedRequestBody<Id>, res: Response) => {
    try {
      const subject_id = req.body;
      const user_id: Id = req.jwt_payload!.userId;

      const roadmap_id = await subject_controller.generate_exam(
        user_id,
        subject_id
      );

      res.status(StatusCodes.CREATED).json({ id: roadmap_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

export default router;
