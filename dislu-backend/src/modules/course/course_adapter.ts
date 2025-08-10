import { Router, Response } from "express";
import CourseController from "./course_controller.js";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { Id } from "../shared/utils/types.js";
import { CreateCourseDTO } from "./models/course.js";
import { return_http_error } from "../shared/error/http_error.js";
import { StatusCodes, ReasonPhrases } from "http-status-codes";

const router = Router();

router.post(
  "/create",
  async (req: TypedRequestBody<CreateCourseDTO>, res: Response) => {
    try {
      const course_controller = new CourseController();
      const create_course_dto = req.body;

      const course_id: Id = await course_controller.create(create_course_dto);

      res.status(StatusCodes.CREATED).json({ id: course_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

export default router;
