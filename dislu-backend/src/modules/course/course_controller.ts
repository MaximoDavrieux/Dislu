import { HTTPError } from "../shared/error/http_error.js";
import EnrollStudentDTO from "../user/models/enroll_student_dto.js";
import {
    CreateUserXCourseDTO,
    UserXCourse,
} from "../user_x_course/models/user_x_course.js";
import UserXCourseRepository from "../user_x_course/user_x_course_repository.js";
import CourseRepository from "./course_repository.js";
import Role from "../user_x_course/models/role.js";
import { Id } from "../shared/utils/types.js";
import { Course, CreateCourseDTO } from "./models/course.js";
import InstitutionController from "../institution/institution_controller.js";
import { validate_matriculation_key } from "./utils.js";

import { StatusCodes, ReasonPhrases } from "http-status-codes";

class CourseController {
    repository: CourseRepository;

    constructor() {
        this.repository = new CourseRepository();
    }

    public async create(create_course_dto: CreateCourseDTO): Promise<Id> {
        console.log("DTO" + create_course_dto);

        console.log("Se crea el curso para institucion" + create_course_dto.institution_id);
        const institution_id = await new InstitutionController().read_by_id(create_course_dto.institution_id)

        const created_course_id = await this.repository.create(create_course_dto);

        if (!created_course_id) {
            throw new HTTPError(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT);
        }

        return created_course_id;
    }

    public async read_by_id(id: Id): Promise<Course> {
        const course = await this.repository.read_by_id(id);
        if (!course) {
            throw new HTTPError(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND);
        }

        return course;
    }

    public async enroll_student(
        enroll_student_dto: EnrollStudentDTO
    ): Promise<Id> {
        const course = await this.repository.read_by_id(
            enroll_student_dto.course_id
        );
        if (!course) {
            throw new HTTPError(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND);
        }

        if (!course.is_self_enrollment_allowed) {
            throw new HTTPError(
                StatusCodes.FORBIDDEN,
                "Course not accept self enrollment"
            );
        }

        if (
            !validate_matriculation_key(
                course.matriculation_key,
                enroll_student_dto.matriculation_key
            )
        ) {
            throw new HTTPError(StatusCodes.FORBIDDEN, "User not allowed to enroll");
        }

        const create_user_x_course: CreateUserXCourseDTO = {
            user_id: enroll_student_dto.user_id,
            course_id: enroll_student_dto.course_id,
            role: Role.STUDENT,
        };

        const user_x_course_repository = new UserXCourseRepository();
        const new_user_x_course_id = await user_x_course_repository.create(
            create_user_x_course
        );

        if (!new_user_x_course_id) {
            throw new HTTPError(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT);
        }

        return new_user_x_course_id;
    }

    public async getCourses() {
        const courses = await this.repository.read_all();
        if (!courses) {
            throw new HTTPError(StatusCodes.NOT_FOUND, "There isnt any courses");
        }
        return courses;
    }
    //NOTE: Aca habria que fetchear los  
    public async getCourseData(id: Id) {
        const course = await this.repository.read_by_id(id);
        if (!course) {
            throw new HTTPError(StatusCodes.NOT_FOUND, "Course don't found");
        }
        return course;
    }



    public async search(query: string): Promise<Course[]> {
        // Pedimos al repositorio que haga la búsqueda
        const courses = await this.repository.search(query, ["name", "id"]);
        console.log(courses);
        if (!courses || courses.length === 0) {
            // Si no hay coincidencias devolvemos array vacío
            return [];
        }

        return courses;
    }

}

export default CourseController;
