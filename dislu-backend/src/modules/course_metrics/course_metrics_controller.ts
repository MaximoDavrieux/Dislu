import { HTTPError } from "../shared/error/http_error.js";
import { StatusCodes } from "http-status-codes";
import { Id } from "../shared/utils/types.js";
import CourseMetricsRepository from "./course_metrics_repository.js";
import { CourseMetrics } from "./models/course_metrics.js";

class CourseMetricsController {
    repository: CourseMetricsRepository;

    constructor() {
        this.repository = new CourseMetricsRepository();
    }

    public async get_course_metrics(course_id: Id): Promise<CourseMetrics> {
        if (!course_id) {
            throw new HTTPError(StatusCodes.BAD_REQUEST, "Missing course_id parameter");
        }

        const metrics: CourseMetrics = await this.repository.get_course_metrics(course_id);

        if (!metrics) {
            throw new HTTPError(StatusCodes.NOT_FOUND, "Metrics not found for this course");
        }

        return metrics;
    }
}

export default CourseMetricsController;
