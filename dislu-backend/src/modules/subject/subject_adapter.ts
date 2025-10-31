import { Router, Response, Request } from "express";
import SubjectController from "./subject_controller.js";
import { Id } from "../shared/utils/types.js";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { StatusCodes } from "http-status-codes";
import { return_http_error } from "../shared/error/http_error.js";
import { verifyJWT } from "../../utils/jwt-utils.js";
import { GenerateExamDTO } from "./models/subject.js";
import {
  GenerateEvaluationDTO,
  GenerateEvaluationRequest,
} from "./models/generate_evaluation.js";

const router = Router();
const subject_controller = new SubjectController();

router.post(
  "/generate_exam",
  async (req: TypedRequestBody<GenerateExamDTO>, res: Response) => {
    try {
      const exam_dto = req.body;

      const user_id: Id = req.jwt_payload!.userId;
      //const user_id: Id = verifyJWT(req as Request, res)

      const roadmap_id = await subject_controller.generate_exam(
        user_id,
        exam_dto.subject_id
      );

      res.status(StatusCodes.CREATED).json({ id: roadmap_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.post(
  "/generate_evaluation",
  async (req: TypedRequestBody<GenerateEvaluationRequest>, res: Response) => {
    try {
      const user_id: Id = req.jwt_payload!.userId;
      console.log(user_id)

      const generate_evaluation_dto: GenerateEvaluationDTO = {
        request_user_id: user_id,
        ...req.body,
      };

      console.log(generate_evaluation_dto);
      const exam_id = await subject_controller.evaluate_exam(
        generate_evaluation_dto
      );

      res.status(StatusCodes.CREATED).json({ id: exam_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

export default router;
