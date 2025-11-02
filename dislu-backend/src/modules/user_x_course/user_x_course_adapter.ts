/**
import { Router, Request, Response, CookieOptions } from "express";
import { TypedRequestBody } from "../shared/models/typed_request.js";

import { HTTPError, return_http_error } from "../shared/error/http_error.js";
import { Id } from "../shared/utils/types.js";

import { ReasonPhrases, StatusCodes } from "http-status-codes";

import multer from "multer";
import UserXCourseController from "./user_x_course_controller.js";
import { CreateUserXCourseDTO } from "./models/user_x_course.js";

const router = Router();
const controller = new UserXCourseController();
const upload = multer({ storage: multer.memoryStorage() });

 
router.post(
  "/create",
  async (req: TypedRequestBody<CreateUserXCourseDTO>, res: Response) => {
    try {
      const create_user_dto = req.body;
      
      const user_id: Id = await controller.create(create_user_dto);
      
      res.status(StatusCodes.CREATED).json({ id: user_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.get("/get_professor_by_external_id/:id", async (req, res: Response) => {
  try {
    const user_id: Id = req.params.id;
    const user_data = await controller.get_professor_by_external_id(user_id);
    res.status(StatusCodes.OK).json(user_data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

export default router;
*/
