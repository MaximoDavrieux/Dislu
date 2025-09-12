import { Router, Response, Request } from "express";
import CourseController from "./course_controller.js";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { Id } from "../shared/utils/types.js";
import { CreateCourseDTO } from "./models/course.js";
import { return_http_error } from "../shared/error/http_error.js";
import { StatusCodes } from "http-status-codes";

const router = Router();
const course_controller = new CourseController();

// Crear curso
router.post(
    "/create",
    async (req: TypedRequestBody<CreateCourseDTO>, res: Response) => {
        try {
            console.log("Creando curso en back " + req.body.institution_id);
            const create_course_dto = req.body;

            const course_id: Id = await course_controller.create(create_course_dto);

            console.log("Id creado " + course_id);
            res.status(StatusCodes.CREATED).json({ id: course_id });
        } catch (error: unknown) {
            return_http_error(res, error);
        }
    }
);

// Buscar cursos por query param ?q=texto
router.get(
    "/search",
    async (req: Request, res: Response) => {
        try {
            const query = (req.query.q as string)?.toLowerCase() ?? "";
            console.log("buscando con query: ", query)
            const courses = await course_controller.search(query);
            console.log("cursos encontrados: ", courses)
            res.status(StatusCodes.OK).json({ courses });
        } catch (error: unknown) {
            return_http_error(res, error);
        }
    }
);

export default router;
