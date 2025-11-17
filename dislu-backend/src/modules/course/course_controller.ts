import { HTTPError } from "../shared/error/http_error.js";
import EnrollStudentDTO from "../user/models/enroll_student_dto.js";
import {
  CreateUserXCourseDTO,
  UserXCourse,
} from "../user_x_course/models/user_x_course.js";
import UserXCourseRepository from "../user_x_course/user_x_course_repository.js";
import CourseRepository from "./course_repository.js";
import Role from "../user_x_course/models/role.js";
import { ContentType, Id, PublicFile } from "../shared/utils/types.js";
import {
  AddUserDTO,
  Course,
  courseUpdateResult,
  CourseUser,
  CreateCourseDTO,
  RemoveUserDTO,
  UpdateCourseDTO,
  UpdateCourseUsersDTO,
} from "./models/course.js";
import InstitutionController from "../institution/institution_controller.js";
import { validate_matriculation_key } from "./utils.js";

import { StatusCodes, ReasonPhrases } from "http-status-codes";
import UserController from "../user/user_controller.js";
import RoadmapController from "../roadmap/roadmap_controller.js";
import { User } from "../user/models/user.js";
import AssignProfessorDTO from "../user/models/assign_professor_dto.js";
import { eq } from "drizzle-orm";
import UserXCourseController from "../user_x_course/user_x_course_controller.js";
import ObjectStorage from "../../persistence/object_storage/object_storage.js";
import UserRepository from "../user/user_repository.js";

class CourseController {
  repository: CourseRepository;
  object_storage: ObjectStorage;

  constructor() {
    this.repository = new CourseRepository();
    this.object_storage = new ObjectStorage();
  }

  public async create(
    create_course_dto: CreateCourseDTO,
    file?: any
  ): Promise<Id> {
    let created_course_id: Id | undefined;

    await new InstitutionController().read_by_id(
      create_course_dto.institution_id
    );

    // Caso 1: hay archivo
    if (file && !create_course_dto.image_link) {
      console.log("Subiendo imagen");
      const path = "courses_images";

      const upload_file_response = await this.object_storage.upload_file(
        path,
        create_course_dto.name,
        file.buffer,
        ContentType.IMAGE,
        PublicFile.YES
      );

      const cacheBuster = `?v=${Date.now()}`;
      create_course_dto.image_link =
        "https://storage.googleapis.com/dislu-bucket/" +
        encodeURIComponent(path) +
        "/" +
        encodeURIComponent(upload_file_response.file_name) +
        cacheBuster;
    }

    // Caso 2: viene link → descargar y subir
    else if (!file && create_course_dto.image_link) {
      const response = await fetch(create_course_dto.image_link);
      const arrayBuffer = await response.arrayBuffer();
      const imageBuffer = Buffer.from(arrayBuffer);

      // Obtener extensión real por Content-Type
      const contentType = response.headers.get("content-type") || "image/jpeg";
      console.log("AAA");
      console.log(contentType);

      const extension = contentType.split("/")[1]; // ej: image/jpeg → "jpeg"

      const fileNameWithExt = `${create_course_dto.name}.${extension}`;

      const path = "courses_images";

      const upload_file_response = await this.object_storage.upload_file(
        path,
        fileNameWithExt,
        imageBuffer,
        ContentType.IMAGE,
        PublicFile.YES
      );

      const cacheBuster = `?v=${Date.now()}`;
      create_course_dto.image_link =
        "https://storage.googleapis.com/dislu-bucket/" +
        encodeURIComponent(path) +
        "/" +
        encodeURIComponent(upload_file_response.file_name) +
        cacheBuster;
    }

    // Crear el curso
    created_course_id = await this.repository.create(create_course_dto);

    if (!created_course_id) {
      throw new HTTPError(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT);
    }

    return created_course_id;
  }

  public async update(
    update_model_dto: UpdateCourseDTO
  ): Promise<Course | undefined> {
    const course = await this.read_by_id(update_model_dto.id!);

    course.name = update_model_dto.name ?? course.name;
    course.description = update_model_dto.description ?? course.description;
    course.external_reference =
      update_model_dto.external_reference ?? course.external_reference;

    const new_model = await this.repository.update(course);

    return new_model;
  }

  public async read_by_id(id: Id): Promise<Course> {
    const course = await this.repository.read_by_id(id);
    if (!course) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "Invalid course id");
    }
    return course;
  }

  public async get_external(id: Id): Promise<Course> {
    const course = await this.repository.read_by_one(
      eq(this.repository.table.external_reference, id)
    );
    if (!course) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "The course wasnt found");
    }

    return course;
  }

  public async enroll_student(
    enroll_student_dto: EnrollStudentDTO,
    is_connector = false
  ): Promise<Id> {
    const user_x_course_repository = new UserXCourseRepository();

    const course = await this.repository.read_by_id(
      enroll_student_dto.course_id
    );
    if (!course) {
      console.error("Curso no encontrado: ", enroll_student_dto.course_id);
      throw new HTTPError(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND);
    }

    if (!course.is_self_enrollment_allowed && !is_connector) {
      console.warn(
        "No permitido self-enrollment para el curso:",
        enroll_student_dto.course_id
      );
      throw new HTTPError(
        StatusCodes.FORBIDDEN,
        "Course not accept self enrollment"
      );
    }

    const is_key_valid = validate_matriculation_key(
      course.matriculation_key,
      enroll_student_dto.matriculation_key
    );

    if (!is_key_valid) {
      console.warn(
        "Clave de matriculación incorrecta para usuario:",
        enroll_student_dto.user_id,
        "en curso:",
        enroll_student_dto.course_id
      );
      throw new HTTPError(StatusCodes.FORBIDDEN, "User not allowed to enroll");
    }

    const already_enrolled =
      await user_x_course_repository.read_by_user_and_course(
        enroll_student_dto.user_id,
        enroll_student_dto.course_id
      );

    if (already_enrolled) {
      console.warn(
        "Usuario ya inscripto en el curso:",
        enroll_student_dto.user_id,
        enroll_student_dto.course_id
      );
      return already_enrolled.id;
    }

    const create_user_x_course: CreateUserXCourseDTO = {
      user_id: enroll_student_dto.user_id,
      course_id: enroll_student_dto.course_id,
      role: Role.STUDENT,
    };

    console.log("Creando user_x_course:", create_user_x_course);

    const new_user_x_course_id = await user_x_course_repository.create(
      create_user_x_course
    );

    if (!new_user_x_course_id) {
      console.error("Error al crear la inscripción del usuario en el curso");
      throw new HTTPError(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT);
    }

    console.log("Inscripción realizada con éxito. ID:", new_user_x_course_id);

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
      throw new HTTPError(StatusCodes.NOT_FOUND, "Course not found");
    }
    return course;
  }

  //TODO: Agregar el tipo del return
  public async getAllCourseData(course_id: Id, user_id: Id) {
    const course = await this.repository.read_by_id(course_id);
    if (!course) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "Course not found");
    }
    const student = await new UserXCourseController().getStudent(
      course_id,
      user_id
    );
    const roadmaps = await new RoadmapController().getCourseRoadmaps(course_id);
    const courseWithRoadmaps = {
      ...course,
      roadmaps,
      student,
    };

    return courseWithRoadmaps;
  }

  public async isUserInCourse(course_id: Id, user_id: Id) {
    await new UserXCourseController().getStudent(course_id, user_id);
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

  public async assign_professor(
    assign_professor_dto: AssignProfessorDTO
  ): Promise<Id> {
    const course = await this.repository.read_by_id(
      assign_professor_dto.course_id
    );
    const user: User = await new UserController().read_by_id(
      assign_professor_dto.user_id
    );
    if (!course) {
      throw new HTTPError(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND);
    }

    const create_user_x_course: CreateUserXCourseDTO = {
      user_id: assign_professor_dto.user_id,
      course_id: assign_professor_dto.course_id,
      role: Role.PROFESSOR,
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

  public async get_institution_courses(institution_id: Id): Promise<any[]> {
    const institution_courses = await this.repository.read_all(
      undefined,
      eq(this.repository.table.institution_id, institution_id)
    );
    if (!institution_courses)
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error while getting insitution courses"
      );

    const coursesWithCounts = await Promise.all(
      institution_courses.map(async (course) => {
        const users = await this.getCourseUsers(course.id);
        const studentCount = users.filter((u) => u.role === "STUDENT").length;
        const professorCount = users.filter(
          (u) => u.role === "PROFESSOR"
        ).length;

        return {
          ...course,
          student_count: studentCount,
          professor_count: professorCount,
        };
      })
    );

    return coursesWithCounts;
  }

  public async getCourseUsers(course_id: Id): Promise<CourseUser[]> {
    const users = await this.repository.getCourseUsers(course_id);
    if (!users)
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error while getting users from course"
      );
    return users;
  }

  public async removeUser(removeUserDTO: RemoveUserDTO, user_req: User): Promise<UserXCourse> {

    const user_x_course_repository = new UserXCourseRepository();
    const user_x_course_controller = new UserXCourseController();
    const user_controller = new UserController();
    const user_to_remove = await user_controller.read_by_id(removeUserDTO.user_id);

    const user_to_remove_role = await user_x_course_controller.read_by_user_and_course(
      user_to_remove.id,
      removeUserDTO.course_id!.toString()
    );

    if (user_to_remove_role.role == "PROFESSOR")
      throw new HTTPError(StatusCodes.FORBIDDEN, "You cant kick a professor from course");



    const removed_user = await user_x_course_repository.update(
      {
        ...user_to_remove_role,
        banned: true
      }
    )
    if (!removed_user)
      throw new HTTPError(StatusCodes.INTERNAL_SERVER_ERROR,
        "Error while kicking user");
    return removed_user;
  }


  public async addUser(addUserDTO: AddUserDTO): Promise<Id> {
    const user_x_course_repository = new UserXCourseRepository();
    const user_controller = new UserController();
    const user_to_add = await user_controller.read_by_id(addUserDTO.user_id);
    const user_to_add_role = await user_x_course_repository.read_by_user_and_course_banned(
      user_to_add.id,
      addUserDTO.course_id!.toString()
    );
    const course = await this.read_by_id(
      addUserDTO.course_id!.toString());



    if (user_to_add_role) {
      const added_user = await user_x_course_repository.update(
        {
          ...user_to_add_role,
          banned: false,
          role: addUserDTO.role
        }
      )
      if (added_user?.user_id) return added_user.user_id
      else throw new HTTPError(StatusCodes.INTERNAL_SERVER_ERROR,
        "Error in adding the user back on the course");

    } else {
      switch (addUserDTO.role) {
        case Role.PROFESSOR:
          return this.assign_professor({ user_id: addUserDTO.user_id, course_id: addUserDTO.course_id })
        case Role.STUDENT:
          const enroll: EnrollStudentDTO = { user_id: addUserDTO.user_id, course_id: addUserDTO.course_id, matriculation_key: course.matriculation_key! }
          return this.enroll_student(enroll, true);
        default:
          throw new HTTPError(StatusCodes.INTERNAL_SERVER_ERROR,
            "The passed role doesnt exists");
      }
    }

  }

  public async updateUsers(
    course_id: Id,
    updateCourseUsersdto: UpdateCourseUsersDTO
  ): Promise<courseUpdateResult> {
    const users = await this.getCourseUsers(course_id);
    const usersMap = new Map(
      users.map((u) => [u.user_id, { role: u.role, banned: u.banned }])
    );
    const studentSet = new Set(updateCourseUsersdto.students);
    const profesorSet = new Set(updateCourseUsersdto.profesors);

    console.log("Estudiantes a agregar" + studentSet);

    const user_x_course_repository = new UserXCourseRepository();

    const students_to_add: CreateUserXCourseDTO[] =
      updateCourseUsersdto.students
        .filter((student_id) => !usersMap.has(student_id))
        .map((student_id) => ({
          user_id: student_id,
          course_id: course_id,
          role: Role.STUDENT,
        }));

    const profesors_to_add: CreateUserXCourseDTO[] =
      updateCourseUsersdto.profesors
        .filter((profesor_id) => !usersMap.has(profesor_id))
        .map((profesor_id) => ({
          user_id: profesor_id,
          course_id: course_id,
          role: Role.PROFESSOR,
        }));

    const change_to_student: Id[] = updateCourseUsersdto.students.filter(
      (student_id) => usersMap.get(student_id)?.role == Role.PROFESSOR
    );
    console.log("Cambiar de profesor a estudiante" + change_to_student);
    const change_to_profesor: Id[] = updateCourseUsersdto.profesors.filter(
      (profesor_id) => usersMap.get(profesor_id)?.role == Role.STUDENT
    );

    console.log("Cambiar de estudiante a profesor" + change_to_profesor);
    const re_add_student: Id[] = updateCourseUsersdto.students
      .concat(updateCourseUsersdto.profesors)
      .filter((user_id) => usersMap.get(user_id)?.banned == true);

    const users_to_remove: Id[] = users
      .filter(
        (user) =>
          !studentSet.has(user.user_id as Id) &&
          !profesorSet.has(user.user_id as Id)
      )
      .map((u) => u.user_x_course_id) as Id[];

    const result = await user_x_course_repository.updateUsers(
      course_id,
      students_to_add,
      profesors_to_add,
      change_to_student,
      change_to_profesor,
      users_to_remove,
      re_add_student
    );

    if (!result)
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Course couldnt updated. Course ID: " + course_id
      );

    return result;
  }
}

export default CourseController;
