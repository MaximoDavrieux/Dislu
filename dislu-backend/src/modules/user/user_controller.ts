import UsersRepository from "./user_repository.js";
import { CreateUserDTO, User } from "./models/user.js";
import EnrollStudentDTO from "./models/enroll_student_dto.js";
import { HTTPError } from "../shared/error/http_error.js";
import CourseController from "../course/course_controller.js";
import { Id } from "../shared/utils/types.js";
import InstitutionController from "../institution/institution_controller.js";
import { ReasonPhrases, StatusCodes } from "http-status-codes";
import { UserDataResponseDTO, UserDataRequestDTO } from "./models/user_data_dto.js";
import { user_data_selector } from "../../persistence/drizzle_orm/selectors.js"
class UserController {
  repository: UsersRepository;

  constructor() {
    this.repository = new UsersRepository();
  }

  public async create(create_user_dto: CreateUserDTO): Promise<Id> {
    new InstitutionController().read_by_id(create_user_dto.institution_id);

    const created_user_id = await this.repository.create(create_user_dto);

    if (!created_user_id) {
      throw new HTTPError(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT);
    }

    return created_user_id;
  }

  public async login(email: string, password: string): Promise<Id> {
    const user = await this.repository.login(email, password);

    if (!user || !user.id) {
      throw new HTTPError(StatusCodes.UNAUTHORIZED, "No matching credentials");
    }

    return user.id;
  }

  public async enroll(enroll_student_dto: EnrollStudentDTO): Promise<Id> {
    const course_controller = new CourseController();

    const student = await this.repository.read_by_id(
      enroll_student_dto.user_id, user_data_selector
    );
    console.log("Id en enroll  " + student?.id);

    if (!student) {
      throw new HTTPError(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND);
    }

    const enrollment_id: Id = await course_controller.enroll_student(
      enroll_student_dto
    );
    return enrollment_id;
  }

  public async data(user_data_dto: UserDataRequestDTO): Promise<UserDataResponseDTO> {
    console.log(user_data_dto);

    const user = await this.repository.read_by_id(
      user_data_dto.user_id)
    console.log(user);
    if (!user) {
      throw new HTTPError(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND);
    }
    return user;
  }

  //NOTE: Esto lo hago aca pero capaz es mejor hacerlo directo en el controller de course
  public async getUserCourses(id: Id) {

    const course_controller = new CourseController();

    const courses = await course_controller.getCourses();
    return courses;

  }
}

export default UserController;
