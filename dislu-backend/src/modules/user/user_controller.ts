import UserRepository, { PublicUser } from "./user_repository.js";
import { CreateUserDTO, UpdateUserDTO, User } from "./models/user.js";
import EnrollStudentDTO from "./models/enroll_student_dto.js";
import { HTTPError } from "../shared/error/http_error.js";
// Removed static import to break circular dependency - use dynamic import where needed
// import CourseController from "../course/course_controller.js";
import { ContentType, Id, PublicFile } from "../shared/utils/types.js";
import InstitutionController from "../institution/institution_controller.js";
import { ReasonPhrases, StatusCodes } from "http-status-codes";
import ModifyUserDTO from "./models/modify_user_dto.js";
import AssignProfessorDTO from "./models/assign_professor_dto.js";
import {
  UserDataResponseDTO,
  UserDataRequestDTO,
} from "./models/user_data_dto.js";
import { user_data_selector } from "../../persistence/drizzle_orm/selectors.js";
import UserXCourseController from "../user_x_course/user_x_course_controller.js";
import { CourseDataXUser } from "../user_x_course/models/user_x_course.js";
import StudentXSubjectController from "../student_x_subject/student_x_subject__controller.js";
import { SubjectDataXUser } from "../student_x_subject/models/student_x_subject.js";
import { Institution } from "../institution/models/institution.js";
import InstitutionAllowedEmailController from "../institution_allowed_emails/institution_allowed_email_controller.js";
import { hashPassword, checkPassword } from "../../utils/encryption.js";
import { eq } from "drizzle-orm";
import { UpdateProfilePictureResponse } from "./models/update_profile_picture_dto.js";
import ObjectStorage from "../../persistence/object_storage/object_storage.js";
import { OAuth2Client } from "google-auth-library";
import { connector_sync } from "../connector/connector_sync.js";

class UserController {
  repository: UserRepository;
  object_storage: ObjectStorage;
  googleClient: OAuth2Client;

  constructor() {
    this.repository = new UserRepository();
    this.object_storage = new ObjectStorage();
    this.googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
  }

  public async create(
    create_user_dto: CreateUserDTO,
    connector: boolean = false
  ): Promise<Id> {
    if (!create_user_dto.institution_id) {
      const user_institution = await new InstitutionController().read_by_domain(
        create_user_dto.email.split("@")[1]
      );
      //Podriamos hacer que tambien la busque en allowed list

      if (!user_institution) {
        throw new HTTPError(
          403,
          "Inserted email domain does not belong to the institution"
        );
      }

      create_user_dto.institution_id = user_institution?.id!;
    }

    //const user_institution: Institution = await new InstitutionController().read_by_id(
    //create_user_dto.institution_id
    //);

    if (await this.repository.read_by_email(create_user_dto.email)) {
      throw new HTTPError(
        StatusCodes.CONFLICT,
        "This email address is already registered"
      );
    }

    //NOTE: Habria que diferenciar de un usuario que se crea por Oauth a cuando se crea normal
    if (create_user_dto.password && !connector) {
      //throw new HTTPError(StatusCodes.INTERNAL_SERVER_ERROR, "There was an error creating the account");
      create_user_dto.password = await hashPassword(create_user_dto.password);
    }

    const created_user_id = await this.repository.create(create_user_dto);

    if (!created_user_id) {
      throw new HTTPError(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT);
    }

    return created_user_id;
  }

  public async get_external(id: Id): Promise<User> {
    const user = await this.repository.read_by_one(
      eq(this.repository.table.external_reference, id)
    );
    if (!user) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "The user wasnt found");
    }

    return user;
  }

  public async read_by_id(id: Id): Promise<User> {
    const user = await this.repository.read_by_id(id);
    if (!user) {
      throw new HTTPError(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND);
    }

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword as User;
  }

  public async banUser(user_id: Id): Promise<User> {
    const user = await this.repository.read_by_id(user_id);

    if (!user) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "User not found");
    }

    if (user.is_admin) {
      throw new HTTPError(StatusCodes.FORBIDDEN, "Cannot ban an admin user");
    }

    const updated_user = await this.repository.update({
      ...user,
      banned: true,
    });

    if (!updated_user) {
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Failed to ban user"
      );
    }

    const { password, ...userWithoutPassword } = updated_user;
    return userWithoutPassword as User;
  }

  public async unBanUser(user_id: Id): Promise<User> {
    const user = await this.repository.read_by_id(user_id);

    if (!user) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "User not found");
    }

    const updated_user = await this.repository.update({
      ...user,
      banned: false,
    });

    if (!updated_user) {
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Failed to unban user"
      );
    }

    const { password, ...userWithoutPassword } = updated_user;
    return userWithoutPassword as User;
  }

  public async get_hashed_password(id: Id): Promise<string | undefined | null> {
    const user = await this.repository.read_by_id(id);
    if (!user) {
      throw new HTTPError(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND);
    }
    if (!user.password) {
      return undefined;
    }
    return user.password;
  }

  public async login(email: string, plain_password: string): Promise<User> {
    //const user = await this.repository.login(email, password);
    const user = await this.repository.read_by_email(email);

    if (!user || !user.id) {
      throw new HTTPError(StatusCodes.UNAUTHORIZED, "No matching credentials");
    }
    if (!user.password)
      throw new HTTPError(StatusCodes.UNAUTHORIZED, "No matching credentials");

    if (user.banned)
      throw new HTTPError(StatusCodes.FORBIDDEN, "User is banned");

    const result = await checkPassword(plain_password, user.password);
    if (!result) {
      throw new HTTPError(StatusCodes.UNAUTHORIZED, "No matching credentials");
    }
    return user;
  }

  public async enroll(
    enroll_student_dto: EnrollStudentDTO,
    is_connector: boolean = false
  ): Promise<Id> {
    // Dynamic import to avoid circular dependency
    const { default: CourseController } = await import(
      "../course/course_controller.js"
    );
    const course_controller = new CourseController();

    const student = await this.repository.read_by_id(
      enroll_student_dto.user_id,
      user_data_selector
    );
    console.log("Id en enroll  " + student?.id);

    if (!student) {
      throw new HTTPError(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND);
    }

    const response = await course_controller.enroll_student(
      enroll_student_dto,
      is_connector
    );

    return response;
  }

  public async assign_professor(
    assign_professor_dto: AssignProfessorDTO
  ): Promise<Id> {
    // Dynamic import to avoid circular dependency
    const { default: CourseController } = await import(
      "../course/course_controller.js"
    );
    const course_controller = new CourseController();

    const professor = await this.repository.read_by_id(
      assign_professor_dto.user_id
    );

    if (!professor) {
      throw new HTTPError(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND);
    }

    const response = await course_controller.assign_professor(
      assign_professor_dto
    );

    return response;
  }

  public async is_admin(id: Id): Promise<boolean> {
    const user = await this.read_by_id(id);

    return user.is_admin!;
  }

  public async modify_user(
    modify_user_dto: UpdateUserDTO,
    admin_req: boolean = false
  ) {
    const user = await this.read_by_id(modify_user_dto.id!);

    const updated_data: Partial<User> = {
      name: modify_user_dto.name,
      surname: modify_user_dto.surname,
      external_reference: modify_user_dto.external_reference,
      profile_picture: modify_user_dto.profile_picture,
    };

    if (admin_req) {
      if (modify_user_dto.email) {
        updated_data.email = modify_user_dto.email;
      }
      if (modify_user_dto.password) {
        updated_data.password = modify_user_dto.password;
      }
    }

    const response = await this.repository.modify_user(updated_data, user.id);
    return response;
  }

  public async data(
    user_data_dto: UserDataRequestDTO
  ): Promise<UserDataResponseDTO> {
    console.log(user_data_dto);
    /*
        const user =
          await this.repository.read_by_one(
            eq(this.repository.table.id, user_data_dto.user_id),
            user_data_selector);
        console.log(user);*/
    const user = await this.repository.data(user_data_dto.user_id);
    if (!user) {
      throw new HTTPError(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND);
    }
    return user;
  }

  public async getUserCourses(id: Id): Promise<CourseDataXUser[]> {
    const user_x_course_controller = new UserXCourseController();
    const courses: CourseDataXUser[] =
      await user_x_course_controller.getUserCourses(id);
    if (!courses) {
      throw new HTTPError(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND);
    }
    return courses;
  }

  public async getUserRoadmapData(
    user_id: Id,
    roadmap_id: Id
  ): Promise<SubjectDataXUser[]> {
    const user_x_subject_controller = new StudentXSubjectController();
    const subjects = await user_x_subject_controller.getStudentRoadmapSubjects(
      user_id,
      roadmap_id
    );
    return subjects;
  }

  public async getInstitutionUsers(institution_id: Id): Promise<User[]> {
    //TODO: Agregar el selector para solo traer datos no sensibles
    const institution_users = await this.repository.read_all(
      user_data_selector,
      eq(this.repository.table.institution_id, institution_id)
    );
    if (!institution_users)
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error while getting insitution users"
      );

    return institution_users;
  }

  public async update_profile_picture(
    user_id: Id,
    file: any
  ): Promise<UpdateProfilePictureResponse> {
    const user: User = await this.read_by_id(user_id);

    const path = "profile_pictures";

    if (user.profile_picture != null) {
      await this.object_storage.delete_file(path, user.id);
    }

    const upload_file_response = await this.object_storage.upload_file(
      path,
      user.id,
      file.buffer,
      ContentType.IMAGE,
      PublicFile.YES
    );
    const cacheBuster = `?v=${Date.now()}`;
    const profile_picture: string =
      "https://storage.googleapis.com/dislu-bucket/" +
      path +
      "/" +
      upload_file_response.file_name +
      cacheBuster;
    console.log(profile_picture);

    const modified_data: Partial<User> = { profile_picture: profile_picture };

    await this.repository.modify_user(modified_data, user.id);

    const response: UpdateProfilePictureResponse = {
      user_id: user.id,
      profile_picture: profile_picture,
    };

    return response;
  }

  public async google_auth(token: string): Promise<User> {
    if (!token)
      throw new HTTPError(StatusCodes.NOT_FOUND, "Missing google token");

    const ticket = await this.googleClient.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload)
      throw new HTTPError(StatusCodes.UNAUTHORIZED, "Invalid token");
    const {
      email,
      name,
      given_name,
      family_name,
      picture,
      sub: googleId,
    } = payload;
    if (!email)
      throw new HTTPError(
        StatusCodes.NOT_FOUND,
        "The user email couldnt be retrieved"
      );
    console.log("Autenticando usuario con google" + email);
    const user = await this.repository.read_by_email(email);
    //const user_institution: Institution = await new InstitutionController().read_by_name("UTN");
    if (user && user.banned)
      throw new HTTPError(StatusCodes.FORBIDDEN, "User is banned");

    if (!user) {
      const user_id = await this.create({
        name: given_name ? given_name : "Missing user name",
        surname: family_name ? family_name : "Missing user surname",
        email: email,
        profile_picture: picture,
      } as CreateUserDTO);
      const created_user = await this.repository.read_by_id(user_id);
      if (!created_user)
        throw new HTTPError(
          StatusCodes.INTERNAL_SERVER_ERROR,
          "There was an error creating the user in the google oauth process"
        );
      if (created_user.institution_id) {
        connector_sync(
          created_user.institution_id,
          "student",
          user_id,
          "create"
        );
      }

      return created_user;
    } else return user;
  }

  public async getAllUsers(): Promise<PublicUser[]> {
    const users = await this.repository.read_all_public();
    if (!users) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "No users found");
    }
    return users;
  }

  public async updateProfile(user_data: UpdateUserDTO, user_id: Id) {
    const user = await this.read_by_id(user_id);
    if (!user)
      throw new HTTPError(StatusCodes.INTERNAL_SERVER_ERROR, "Invalid user");
    console.log(user_data.name);
    const response = await this.repository.modify_user(user_data, user_id);
    return response;
  }
}

export default UserController;
