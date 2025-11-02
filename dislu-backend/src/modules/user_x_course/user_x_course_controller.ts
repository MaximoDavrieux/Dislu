import { StatusCodes } from "http-status-codes";
import { HTTPError } from "../shared/error/http_error.js";
import { Id } from "../shared/utils/types.js";
import UserXCourseRepository from "./user_x_course_repository.js";
import {
  CourseDataXUser,
  CreateUserXCourseDTO,
  UserXCourse,
} from "./models/user_x_course.js";
import Role from "./models/role.js";
import UserController from "../user/user_controller.js";
import { Course } from "../course/models/course.js";
import { and, eq } from "drizzle-orm";
class UserXCourseController {
  repository: UserXCourseRepository;

  constructor() {
    this.repository = new UserXCourseRepository();
  }

  public async read_by_id(id: Id): Promise<UserXCourse> {
    const user_x_course = await this.repository.read_by_id(id);
    if (!user_x_course) {
      throw new HTTPError(StatusCodes.FORBIDDEN, "Invalid User x Course id");
    }

    return user_x_course;
  }

  public async read_by_user_id(id: Id): Promise<UserXCourse> {
    const user_x_course = await this.repository.read_by_one(
      eq(this.repository.table.user_id, id)
    );
    if (!user_x_course) {
      throw new HTTPError(StatusCodes.FORBIDDEN, "Invalid user id");
    }

    return user_x_course;
  }

  public async read_by_user_and_course(
    user_id: Id,
    course_id: Id
  ): Promise<UserXCourse> {
    const user_x_course = await this.repository.read_by_user_and_course(
      user_id,
      course_id
    );
    if (!user_x_course) {
      throw new HTTPError(StatusCodes.FORBIDDEN, "Invalid user or course");
    }

    return user_x_course;
  }

  public async does_the_user_have_permissions(
    user_id: Id,
    course_id: Id,
    role?: Role,
    only_admin: boolean = false
  ): Promise<boolean> {
    const user_controller = new UserController();
    const user = await user_controller.read_by_id(user_id);
    if (user.is_admin) {
      return true;
    }

    if (!role) {
      throw new HTTPError(StatusCodes.BAD_REQUEST, "Role not found");
    }

    const user_x_course = await this.read_by_user_and_course(
      user_id,
      course_id
    );

    if (
      user_x_course.role !== role ||
      only_admin ||
      user_x_course.banned ||
      user.banned
    ) {
      throw new HTTPError(StatusCodes.UNAUTHORIZED, "User unauthorized");
    }

    return true;
  }
  public async getUserCourses(id: Id): Promise<CourseDataXUser[]> {
    const userCourses = await this.repository.read_user_courses(id);
    console.log("Curso del usuario con Id " + id + "\n " + userCourses);
    if (!userCourses) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "No se encontraron cursos");
    }
    return userCourses;
  }

  public async getStudent(course_id: Id, user_id: Id): Promise<UserXCourse> {
    const student = await this.repository.read_by_one(
      and(
        eq(this.repository.table.course_id, course_id),
        eq(this.repository.table.user_id, user_id)
      )!
    );
    if (!student)
      throw new HTTPError(
        StatusCodes.FORBIDDEN,
        "The user is not part of this course"
      );
    return student;
  }
  /*
  public async get_professor_by_external_id(
    id: Id
  ): Promise<Array<UserXCourse>> {
    const user = await this.repository.get_professor_by_external_id(id);
    if (!user) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "The user wasnt found");
    }

    return user;
  }
  */
}
export default UserXCourseController;
