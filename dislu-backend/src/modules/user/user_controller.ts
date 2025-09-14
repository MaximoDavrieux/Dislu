import UserRepository from "./user_repository.js";
import {CreateUserDTO, User} from "./models/user.js";
import EnrollStudentDTO from "./models/enroll_student_dto.js";
import {HTTPError} from "../shared/error/http_error.js";
import CourseController from "../course/course_controller.js";
import {Id} from "../shared/utils/types.js";
import InstitutionController from "../institution/institution_controller.js";
import {ReasonPhrases, StatusCodes} from "http-status-codes";

class UserController {
  repository: UserRepository;

  constructor() {
    this.repository = new UserRepository();
  }

  public async create(create_user_dto: CreateUserDTO): Promise<Id> {
    await new InstitutionController().read_by_id(
      create_user_dto.institution_id
    );

    const created_user_id = await this.repository.create(create_user_dto);

    if (!created_user_id) {
      throw new HTTPError(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT);
    }

    return created_user_id;
  }

  public async read_by_id(id: Id): Promise<User> {
    const user = await this.repository.read_by_id(id);
    if (!user) {
      throw new HTTPError(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND);
    }

    return user;
  }

  public async login(email: string, password: string): Promise<Id> {
    const user = await this.repository.login(email, password);

    if (!user.id) {
      throw new HTTPError(StatusCodes.UNAUTHORIZED, ReasonPhrases.UNAUTHORIZED);
    }

    return user.id;
  }

  public async enroll(enroll_student_dto: EnrollStudentDTO): Promise<Id> {
    const course_controller = new CourseController();

    const student = await this.repository.read_by_id(
      enroll_student_dto.user_id
    );

    if (!student) {
      throw new HTTPError(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND);
    }

    return await course_controller.enroll_student(enroll_student_dto);
  }
/*
  public async is_admin(id : Id):Promise<Boolean>{
    const user = await this.repository.read_by_id(id);
    return user.is_admin!;
  }*/
}

export default UserController;
