import { Router, Response } from "express";
import CourseController from "./course_controller.js";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { Id } from "../shared/utils/types.js";
import { CreateCourseDTO } from "./models/course.js";
import { return_http_error } from "../shared/error/http_error.js";
import { StatusCodes, ReasonPhrases } from "http-status-codes";
import { verify } from "crypto";
import { verifyJWT } from "../../utils/jwt-utils.js";

const router = Router();
const course_controller = new CourseController();
//NOTE: Aca tendria que agarrar la institucion de quien hace la request mas adelante
router.post(
  "/create",
  async (req: TypedRequestBody<CreateCourseDTO>, res: Response) => {
    try {
      console.log("Creando curso en back" + req.body.institution_id);
      const create_course_dto = req.body;

      const course_id: Id = await course_controller.create(create_course_dto);

      console.log("Id creado" + course_id);
      res.status(StatusCodes.CREATED).json({ id: course_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

export default router;
