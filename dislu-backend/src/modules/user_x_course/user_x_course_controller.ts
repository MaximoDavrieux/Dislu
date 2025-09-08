import { StatusCodes } from "http-status-codes";
import { HTTPError } from "../shared/error/http_error.js";
import { Id } from "../shared/utils/types.js";
import UserXCourseRepository from "./user_x_course_repository.js";
import { UserXCourse } from "./models/user_x_course.js";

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
}

export default UserXCourseController;
