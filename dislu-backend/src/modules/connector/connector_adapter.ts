import { Router, Response, Request } from "express";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { Id } from "../shared/utils/types.js";
import { HTTPError, return_http_error } from "../shared/error/http_error.js";
import { StatusCodes, ReasonPhrases } from "http-status-codes";
import Role from "../user_x_course/models/role.js";
import UserController from "../user/user_controller.js";
import { verifyJWT } from "../../utils/jwt-utils.js";
import InstitutionController from "../institution/institution_controller.js";
import { CreateUserDTO, UpdateUserDTO } from "../user/models/user.js";
import CourseController from "../course/course_controller.js";
import { CreateCourseDTO, UpdateCourseDTO } from "../course/models/course.js";
import UserXCourseController from "../user_x_course/user_x_course_controller.js";
import EnrollStudentDTO from "../user/models/enroll_student_dto.js";
import AssignProfessorDTO from "../user/models/assign_professor_dto.js";
import {
  CreateRoadmapDTO,
  UpdateRoadmapDTO,
} from "../roadmap/models/roadmap.js";
import RoadmapController from "../roadmap/roadmap_controller.js";
import multer from "multer";
import { UploadStudyMaterial } from "../roadmap/models/upload_study_material.js";
import StudyMaterialController from "../study_material/study_material_controller.js";

const router = Router();

const user_controller = new UserController();
const course_controller = new CourseController();
const user_x_course_controller = new UserXCourseController();
const roadmap_controller = new RoadmapController();

async function is_admin(req: TypedRequestBody<any>) {
  const user_req_id: Id = req.jwt_payload!.userId;
  const user_req = await user_controller.read_by_id(user_req_id);
  if (!user_req.is_admin) {
    throw new HTTPError(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN);
  }
  return;
}

router.post(
  "/users/create",
  async (req: TypedRequestBody<CreateUserDTO>, res: Response) => {
    try {
      is_admin(req);
      const create_user_dto = req.body;

      const user_id: Id = await user_controller.create(create_user_dto, true);

      res.status(StatusCodes.CREATED).json({ id: user_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.post(
  "/users/update",
  async (req: TypedRequestBody<UpdateUserDTO>, res: Response) => {
    try {
      is_admin(req);
      const update_dto = req.body;

      await user_controller.modify_user(update_dto, true);

      res.status(StatusCodes.CREATED).json({ id: update_dto.id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.get(
  "/users/get_hashed_password/:id",
  async (req: TypedRequestBody<any>, res: Response) => {
    try {
      is_admin(req);

      const user_id: Id = req.params.id;
      const password = await user_controller.get_hashed_password(user_id);
      res.status(StatusCodes.OK).json({ password: password });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.post(
  "/users/enroll",
  async (req: TypedRequestBody<EnrollStudentDTO>, res: Response) => {
    try {
      is_admin(req);

      const enroll_student_dto: EnrollStudentDTO = req.body;
      const enrollment_id: Id = await user_controller.enroll(
        enroll_student_dto
      );

      res.status(StatusCodes.ACCEPTED).json({ id: enrollment_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.post(
  "/users/assign_professor",
  async (req: TypedRequestBody<AssignProfessorDTO>, res: Response) => {
    try {
      is_admin(req);
      const assign_professor_dto = req.body;
      const assignment_id: Id = await user_controller.assign_professor(
        assign_professor_dto
      );

      res.status(StatusCodes.ACCEPTED).json({ id: assignment_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.post(
  "/users/modify_user",
  async (req: TypedRequestBody<UpdateUserDTO>, res: Response) => {
    try {
      is_admin(req);
      const modify_user_dto = req.body;

      await user_controller.modify_user(modify_user_dto, true);

      res.status(StatusCodes.ACCEPTED).send("User modified succesfully");
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.post(
  "/courses/create",
  async (req: TypedRequestBody<CreateCourseDTO>, res: Response) => {
    try {
      is_admin(req);
      const create_course_dto = req.body;
      const course_id: Id = await course_controller.create(create_course_dto);

      res.status(StatusCodes.CREATED).json({ id: course_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.post(
  "/courses/update",
  async (req: TypedRequestBody<UpdateCourseDTO>, res: Response) => {
    try {
      is_admin(req);
      const update_dto = req.body;
      await course_controller.update(update_dto);

      res.status(StatusCodes.ACCEPTED).send("User modified succesfully");
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.post(
  "/roadmaps/create",
  async (req: TypedRequestBody<CreateRoadmapDTO>, res: Response) => {
    try {
      is_admin(req);
      const create_roadmap_dto = req.body;
      const roadmap_id = await roadmap_controller.create(create_roadmap_dto);

      res.status(StatusCodes.CREATED).json({ id: roadmap_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.post(
  "/roadmaps/update",
  async (req: TypedRequestBody<UpdateRoadmapDTO>, res: Response) => {
    try {
      is_admin(req);
      const update_dto = req.body;
      await roadmap_controller.update(update_dto);

      res.status(StatusCodes.ACCEPTED).send("User modified succesfully");
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

const upload = multer({ storage: multer.memoryStorage() });
router.post(
  "/roadmaps/upload_study_material",
  upload.single("file"),
  async (req: TypedRequestBody<UploadStudyMaterial>, res: Response) => {
    try {
      is_admin(req);

      if (!req.file) {
        throw new HTTPError(StatusCodes.BAD_REQUEST, "Not file received");
      }

      const response = await roadmap_controller.upload_study_material(
        req.body.roadmap_id,
        req.file
      );

      res.status(StatusCodes.OK).json(response);
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.get("/study_material/:id", async (req, res: Response) => {
  try {
    const sm_controller = new StudyMaterialController();
    const id: Id = req.params.id;
    const data = await sm_controller.read_by_id(id);
    res.status(StatusCodes.OK).json(data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

export default router;
