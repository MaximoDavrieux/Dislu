import { Router, Response, Request } from "express";
import CourseController from "./course_controller.js";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { Id } from "../shared/utils/types.js";
import {
  CreateCourseDTO,
  UpdateCourseDTO,
  UpdateCourseUsersDTO,
} from "./models/course.js";
import { HTTPError, return_http_error } from "../shared/error/http_error.js";
import { ReasonPhrases, StatusCodes } from "http-status-codes";
import UserController from "../user/user_controller.js";
import multer from "multer";
import { verifyJWT } from "../../utils/jwt-utils.js";
import InstitutionController from "../institution/institution_controller.js";
import { connector_sync } from "../connector/connector_sync.js";
import UserXCourseController from "../user_x_course/user_x_course_controller.js";

const router = Router();
const course_controller = new CourseController();
const upload = multer({ storage: multer.memoryStorage() });
// Crear curso
router.post(
  "/create",
  upload.single("image"),
  async (req: TypedRequestBody<CreateCourseDTO>, res: Response) => {
    try {
      const course_controller = new CourseController();
      const user_controller = new UserController();
      const create_course_dto = req.body;
      console.log("Curso DTO", create_course_dto);
      const user_id: Id = req.jwt_payload!.userId;
      const user = await user_controller.read_by_id(user_id);
      create_course_dto.institution_id = user.institution_id;

      if (!(await user_controller.is_admin(user_id))) {
        throw new HTTPError(StatusCodes.UNAUTHORIZED, "User unauthorized");
      }
      let course_id: Id;
      if (!req.file) {
        const randomId = Math.floor(Math.random() * 220) + 1;
        create_course_dto.image_link = `https://picsum.photos/id/${randomId}/900/600`;
        course_id = await course_controller.create(create_course_dto, req.file);
      }
      course_id = await course_controller.create(create_course_dto, req.file);
      console.log("Id creado" + course_id);
      if (create_course_dto.institution_id) {
        connector_sync(
          create_course_dto.institution_id,
          "course",
          course_id,
          "create"
        );
      }
      res.status(StatusCodes.CREATED).json({ id: course_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.post(
  "/update",
  async (req: TypedRequestBody<UpdateCourseDTO>, res: Response) => {
    try {
      const user_controller = new UserController();
      const user_course_controller = new UserXCourseController();

      const update_dto = req.body;
      const user_req_id: Id = req.jwt_payload!.userId;
      const user_req = await user_controller.read_by_id(user_req_id);

      const user_role = await user_course_controller.read_by_user_and_course(
        user_req.id,
        update_dto.id!
      );

      if (
        (!user_role.role || user_role.role != "PROFESSOR") &&
        !user_req.is_admin
      ) {
        throw new HTTPError(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN);
      }

      await course_controller.update(update_dto);

      // Obtener el institution_id del curso
      const updated_course = await course_controller.read_by_id(update_dto.id!);
      if (updated_course.institution_id) {
        connector_sync(
          updated_course.institution_id,
          "course",
          update_dto.id!,
          "update"
        );
      }

      res.status(StatusCodes.ACCEPTED).send("User modified succesfully");
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.get("/get_external/:id", async (req, res: Response) => {
  try {
    const course_id: Id = req.params.id;
    const course_data = await course_controller.get_external(course_id);
    res.status(StatusCodes.OK).json(course_data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

// Buscar cursos por query param ?q=texto
router.get("/fetch", async (req: Request, res: Response) => {
  try {
    //const query = (req.query.q as string)?.toLowerCase() ?? "";
    const courses_data = await course_controller.getCourses();
    res.status(StatusCodes.OK).json(courses_data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/fetch/:id", async (req: TypedRequestBody<any>, res: Response) => {
  try {
    //const query = (req.query.q as string)?.toLowerCase() ?? "";
    const course_id: Id = req.params.id;
    const user_id: Id = req.jwt_payload!.userId;

    const course_data = await course_controller.getAllCourseData(
      course_id,
      user_id
    );
    console.log(course_data);
    res.status(StatusCodes.OK).json(course_data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/:id/users", async (req: TypedRequestBody<any>, res: Response) => {
  try {
    const course_id: Id = req.params.id;
    const user_id: Id = req.jwt_payload!.userId;
    const course_data = await course_controller.getCourseUsers(course_id);
    console.log(course_data);
    res.status(StatusCodes.OK).json(course_data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.post(
  "/:id/update_users",
  async (req: TypedRequestBody<UpdateCourseUsersDTO>, res: Response) => {
    try {
      const course_id: Id = req.params.id;
      const users: UpdateCourseUsersDTO = req.body;
      const user_id: Id = req.jwt_payload!.userId;
      //TODO: Agregar validacion que el usuario sea administrador de la institucion del curso
      console.log(users);
      const user_controller = new UserController();
      if (!(await user_controller.is_admin(user_id))) {
        throw new HTTPError(StatusCodes.UNAUTHORIZED, "User unauthorized");
      }
      const result = await course_controller.updateUsers(course_id, users);
      res.status(StatusCodes.OK).json(result);
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

//--------------------------------------------------------------

router.get("/:id/metrics/total_students", async (req, res: Response) => {
  try {
    // Funciona Ok
    const course_id: Id = req.params.id;
    const course_data = await course_controller.repository.get_total_students(
      course_id
    );

    if (!course_data) {
      res.status(StatusCodes.NO_CONTENT).send("not found metric");
    } else {
      res.status(StatusCodes.OK).json(course_data);
    }
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/:id/metrics/generated_exams", async (req, res: Response) => {
  try {
    // Funciona Ok
    const course_id: Id = req.params.id;
    const course_data =
      await course_controller.repository.count_generated_exams(course_id);

    if (!course_data) {
      res.status(StatusCodes.NO_CONTENT).send("not found metric");
    } else {
      res.status(StatusCodes.OK).json(course_data);
    }
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/:id/metrics/generated_subjects", async (req, res: Response) => {
  try {
    // Funciona Ok
    const course_id: Id = req.params.id;
    const course_data =
      await course_controller.repository.count_generated_subjects(course_id);

    if (!course_data) {
      res.status(StatusCodes.NO_CONTENT).send("not found metric");
    } else {
      res.status(StatusCodes.OK).json(course_data);
    }
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

//--------------------------------------------------------------

router.get("/:id", async (req, res: Response) => {
  try {
    const course_id: Id = req.params.id;
    const course_data = await course_controller.read_by_id(course_id);
    res.status(StatusCodes.OK).json(course_data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});
export default router;
