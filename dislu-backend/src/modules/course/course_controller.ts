import { HTTPError } from "../shared/error/http_error.js";
import EnrollStudentDTO from "../user/models/enroll_student_dto.js";
import UserXCourse from "../user_x_course/models/user_x_course.js";
import UserXCourseRepository from "../user_x_course/user_x_course_repository.js";
import CourseRepository from "./course_repository.js";
import Role from "../user_x_course/models/role.js";
import { Id } from "../shared/utils/types.js";

class CourseController {
  repository: CourseRepository;

  constructor() {
    this.repository = new CourseRepository();
  }

  public async enroll_student(
    enroll_student_dto: EnrollStudentDTO
  ): Promise<Id> {
    const course = await this.repository.read_by_id(
      enroll_student_dto.course_id
    );
    if (!course) {
      throw new HTTPError(404, "Course not found");
    }

    if (!course.is_self_enrollment_allowed) {
      throw new HTTPError(403, "Course not accept self enrollment");
    }

    if (
      !course.validate_matriculation_key(enroll_student_dto.matriculation_key)
    ) {
      throw new HTTPError(403, "User not allowed to enroll");
    }

    const user_x_course = new UserXCourse({
      user_id: enroll_student_dto.user_id,
      course_id: enroll_student_dto.course_id,
      role: Role.STUDENT,
    });

    const user_x_course_repository = new UserXCourseRepository();
    const new_user_x_course_id = await user_x_course_repository.create(
      user_x_course
    );

    if (!new_user_x_course_id) {
      throw new HTTPError(500, "Internal Server Error");
    }

    return new_user_x_course_id;
  }
}

export default CourseController;
