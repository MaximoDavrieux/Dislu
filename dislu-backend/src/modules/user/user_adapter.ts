import { Router, Request, Response } from "express";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import UserController from "./user_controller.js";
import EnrollStudentDTO from "./models/enroll_student_dto.js";
import { return_http_error } from "../shared/error/http_error.js";
import { Id } from "../shared/utils/types.js";
import { CreateUserDTO } from "./models/user.js";
import { StatusCodes } from "http-status-codes";

const router = Router();
const controller = new UserController();

router.post(
  "/create",
  async (req: TypedRequestBody<CreateUserDTO>, res: Response) => {
    try {
      const user_controller = new UserController();
      const create_user_dto = req.body;

      const course_id: Id = await user_controller.create(create_user_dto);

      res.status(StatusCodes.CREATED).json({ id: course_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);
//WARNING: Esto hay que sacarlo se reemplazo por lo que esta en el endpoint de AUTH
router.post("/login", async (req: Request, res: Response) => {
  // In a future it should be a JWT from a GET request
  try {
    const { email, password } = req.body;
    const user_id = controller.login(email, password);
    res.status(StatusCodes.ACCEPTED).json({ id: user_id });
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.post(
  "/enroll",
  async (req: TypedRequestBody<EnrollStudentDTO>, res: Response) => {
    try {
      const enroll_student_dto = req.body;

      const enrollment_id: Id = await controller.enroll(enroll_student_dto);

      res.status(StatusCodes.ACCEPTED).json({ id: enrollment_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

export default router;
