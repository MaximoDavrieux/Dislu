import UserRepository from "./user_repository.js";
import { CreateUserDTO, User } from "./models/user.js";
import EnrollStudentDTO from "./models/enroll_student_dto.js";
import { HTTPError } from "../shared/error/http_error.js";
import CourseController from "../course/course_controller.js";
import { Id } from "../shared/utils/types.js";
import InstitutionController from "../institution/institution_controller.js";
import { ReasonPhrases, StatusCodes } from "http-status-codes";
import ModifyUserDTO from "./models/modify_user_dto.js";
import AssignProfessorDTO from "./models/assign_professor_dto.js";
import { UserDataResponseDTO, UserDataRequestDTO } from "./models/user_data_dto.js";
import { user_data_selector } from "../../persistence/drizzle_orm/selectors.js"
import UserXCourseController from "../user_x_course/user_x_course_controller.js";
import { Course, CreateCourseDTO } from "../course/models/course.js";
import { CourseDataXUser } from "../user_x_course/models/user_x_course.js";
import StudentXSubjectController from "../student_x_subject/student_x_subject__controller.js";
import { SubjectDataXUser } from "../student_x_subject/models/student_x_subject.js";
import { Institution } from "../institution/models/institution.js";
import InstitutionAllowedEmailController from "../institution_allowed_emails/institution_allowed_email_controller.js";
import { hashPassword, checkPassword } from "../../utils/encryption.js";
import { eq } from "drizzle-orm";

class UserController {
  repository: UserRepository;

  constructor() {
    this.repository = new UserRepository();
  }

  public async create(create_user_dto: CreateUserDTO): Promise<Id> {

    const user_institution: Institution = await new InstitutionController().read_by_id(
      create_user_dto.institution_id
    );

    if (await this.repository.read_by_email(create_user_dto.email)) {
      throw new HTTPError(StatusCodes.CONFLICT, "This email address is already registered");
    }

    if (user_institution.domain != null) {
      if (user_institution.domain != create_user_dto.email.split("@")[1]) {
        throw new HTTPError(
          403,
          "Inserted email domain does not belong to the institution"
        );
      }
    } else {
      await new InstitutionAllowedEmailController().read_by_email(
        create_user_dto.email
      );
    }
    create_user_dto.password = await hashPassword(create_user_dto.password);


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

  public async login(email: string, plain_password: string): Promise<Id> {
    //const user = await this.repository.login(email, password);
    const user = await this.repository.read_by_email(email);

    if (!user || !user.id) {
      throw new HTTPError(StatusCodes.UNAUTHORIZED, "No matching credentials");
    }

    const result = await checkPassword(plain_password, user.password);
    if (!result) {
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


    return await course_controller.enroll_student(enroll_student_dto);
  }

  public async assign_professor(assign_professor_dto: AssignProfessorDTO): Promise<Id> {
    const course_controller = new CourseController();

    const professor = await this.repository.read_by_id(
      assign_professor_dto.user_id
    );

    if (!professor) {
      throw new HTTPError(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND);
    }

    return await course_controller.assign_professor(assign_professor_dto);
  }

  public async is_admin(id: Id): Promise<boolean> {
    const user = await this.read_by_id(id);

    return user.is_admin!;
  }

  public async modify_user(modify_user_dto: ModifyUserDTO, user_req_id: Id) {
    const user = await this.read_by_id(modify_user_dto.user_id);
    const user_req = await this.read_by_id(user_req_id);

    if (user_req_id !== user.id && !user_req.is_admin) {
      throw new HTTPError(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN);
    }

    const updated_data: Partial<User> = { name: modify_user_dto.name, surname: modify_user_dto.surname };

    if (user_req.is_admin) {
      updated_data.email = modify_user_dto.email;
    }

    await this.repository.modify_user(updated_data, user.id);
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

  public async getUserCourses(id: Id): Promise<CourseDataXUser[]> {

    const user_x_course_controller = new UserXCourseController();
    const courses: CourseDataXUser[] = await user_x_course_controller.getUserCourses(id);
    if (!courses) {
      throw new HTTPError(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND);
    }
    return courses;

  }

  public async getUserRoadmapData(user_id: Id, roadmap_id: Id): Promise<SubjectDataXUser[]> {
    const user_x_subject_controller = new StudentXSubjectController();
    const subjects = await user_x_subject_controller.getStudentRoadmapSubjects(user_id, roadmap_id);
    return subjects;
  }


  public async getInstitutionUsers(institution_id: Id): Promise<User[]> {
    //TODO: Agregar el selector para solo traer datos no sensibles
    const institution_users = await this.repository.read_all(user_data_selector, eq(this.repository.table.institution_id, institution_id));

    if (!institution_users)
      throw new HTTPError(StatusCodes.INTERNAL_SERVER_ERROR, 'Error while getting insitution users');

    return institution_users;
  }


}

export default UserController;
