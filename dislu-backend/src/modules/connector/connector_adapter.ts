import { Router, Response, Request } from "express";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { Id } from "../shared/utils/types.js";
import { HTTPError, return_http_error } from "../shared/error/http_error.js";
import { StatusCodes, ReasonPhrases } from "http-status-codes";
import Role from "../user_x_course/models/role.js";
import UserController from "../user/user_controller.js";
import { verifyJWT } from "../../utils/jwt-utils.js";
import InstitutionController from "../institution/institution_controller.js";
import { UpdateUserDTO } from "../user/models/user.js";
import CourseController from "../course/course_controller.js";

const router = Router();

const user_controller = new UserController();

router.post(
  "/users/modify_user",
  async (req: TypedRequestBody<UpdateUserDTO>, res: Response) => {
    try {
      const modify_user_dto = req.body;
      const user_req_id: Id = req.jwt_payload!.userId;
      const user_req = await user_controller.read_by_id(user_req_id);

      if (!user_req.is_admin) {
        throw new HTTPError(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN);
      }

      await user_controller.modify_user(modify_user_dto, user_req.is_admin!);

      res.status(StatusCodes.ACCEPTED).send("User modified succesfully");
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);
export default router;
