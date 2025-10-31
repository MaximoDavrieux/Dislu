import { Router, Response, Request } from "express";
import { Id } from "../shared/utils/types.js";
import { return_http_error } from "../shared/error/http_error.js";
import { StatusCodes } from "http-status-codes";
import CourseMetricsController from "./course_metrics_controller.js";
import {TypedRequestBody} from "../shared/models/typed_request";
import {GetCourseMetricsDTO} from "./models/course_metrics";

const router = Router();
const course_metrics_controller = new CourseMetricsController();

router.get("/get_course_metrics",
    async (req: TypedRequestBody<GetCourseMetricsDTO>, res: Response) => {
    try {
        const course_metrics_dto: GetCourseMetricsDTO = req.body;
        const course_id: Id = course_metrics_dto.course_id;
        const metrics = await course_metrics_controller.get_course_metrics(course_id);
        res.status(StatusCodes.OK).json(metrics);
    } catch (error: unknown) {
        return_http_error(res, error);
    }
});

export default router;
