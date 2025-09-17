import { Router, Response } from "express";
import { Id } from "../shared/utils/types.js";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { StatusCodes } from "http-status-codes";
import { return_http_error } from "../shared/error/http_error.js";
import LearningProgressController from "./learning_progress_controller.js";

const router = Router();
const learning_progress_controller = new LearningProgressController();

router.post("/read_by_id", async (req: TypedRequestBody<Id>, res: Response) => {
  try {
    const learning_progress_id = req.body;
    const user_id: Id = req.jwt_payload!.userId;

    const learning_progress = await learning_progress_controller.read_by_id(
      learning_progress_id
    );

    res.status(StatusCodes.CREATED).json(learning_progress);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

export default router;
