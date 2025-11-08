import { Router, Response, Request } from "express";
import CourseController from "./course_controller.js";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { Id } from "../shared/utils/types.js";
import { CreateCourseDTO, UpdateCourseUsersDTO } from "./models/course.js";
import { HTTPError, return_http_error } from "../shared/error/http_error.js";
import { StatusCodes } from "http-status-codes";
import UserController from "../user/user_controller.js";
import multer from "multer";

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
                create_course_dto.image_link = "default"
                course_id = await course_controller.create(create_course_dto, req.file);
            }
            course_id = await course_controller.create(create_course_dto, req.file);
            console.log("Id creado" + course_id);
            res.status(StatusCodes.CREATED).json({ id: course_id });



        } catch (error: unknown) {
            return_http_error(res, error);
        }
    }
);

// Buscar cursos por query param ?q=texto
router.get(
    "/fetch",
    async (req: Request, res: Response) => {
        try {
            //const query = (req.query.q as string)?.toLowerCase() ?? "";
            const courses_data = await course_controller.getCourses();
            res.status(StatusCodes.OK).json(courses_data);
        } catch (error: unknown) {
            return_http_error(res, error);
        }
    }
);

router.get("/fetch/:id",
    async (req: TypedRequestBody<any>, res: Response) => {
        try {
            //const query = (req.query.q as string)?.toLowerCase() ?? "";
            const course_id: Id = req.params.id;
            const user_id: Id = req.jwt_payload!.userId;

            const course_data = await course_controller.getAllCourseData(course_id, user_id);
            console.log(course_data)
            res.status(StatusCodes.OK).json(course_data);
        } catch (error: unknown) {
            return_http_error(res, error);
        }
    }
);

router.get("/:id/users",
    async (req: TypedRequestBody<any>, res: Response) => {
        try {
            const course_id: Id = req.params.id;
            const user_id: Id = req.jwt_payload!.userId;
            const course_data = await course_controller.getCourseUsers(course_id);
            console.log(course_data)
            res.status(StatusCodes.OK).json(course_data);
        } catch (error: unknown) {
            return_http_error(res, error);
        }
    }
);


router.post("/:id/update_users",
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
            res.status(StatusCodes.OK)
                .json(result
                );
        } catch (error: unknown) {
            return_http_error(res, error);
        }
    }
)
export default router;
