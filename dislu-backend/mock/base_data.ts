import InstitutionController from "../src/modules/institution/institution_controller";
import CourseController from "../src/modules/course/course_controller";
import UserController from "../src/modules/user/user_controller";
import { CreateInstitutionDTO } from "../src/modules/institution/models/institution";
import { CreateCourseDTO } from "../src/modules/course/models/course";
import { User } from "../src/modules/user/models/user";
import { CreateUserDTO } from "../src/modules/user/models/user";
import AssignProfessorDTO from "../src/modules/user/models/assign_professor_dto";
import UserXCourseController from "../src/modules/user_x_course/user_x_course_controller";

const institution_controller = new InstitutionController();
const course_controller = new CourseController();
const user_controller = new UserController();

export default async function inititate_base_data() {
  const create_institution_dto: CreateInstitutionDTO = {
    name: "UTN",
    domain: "frba.utn.edu.ar",
    external_reference: "00000000-0000-4000-8000-000000000000",
  };
  const institution_id = await institution_controller.create(
    create_institution_dto
  );
  console.log("Institution created %s", institution_id);

  const institution = await institution_controller.read_by_id(institution_id);
  console.log(institution);

  const create_course_dto: CreateCourseDTO = {
    institution_id: institution.id!,
    name: "Redes",
    is_self_enrollment_allowed: true,
    matriculation_key: "a",
  };
  const course_id = await course_controller.create(create_course_dto);
  console.log("Course created %s", course_id);

  const course = await course_controller.read_by_id(course_id);
  console.log(course);

  const professor: User = {
    name: "Pepe",
    surname: "Gonzales",
    email: "pepe@frba.utn.edu.ar",
    institution_id: institution_id,
    password: "qwerty",
    id: "",
    created_at: new Date(),
    modified_at: new Date(),
    is_admin: true,
    banned: false,
    profile_picture: "",
    external_reference: null,
  };

  const create_course_dto2: CreateCourseDTO = {
    name: "Matematica Superior",
    institution_id: institution.id,
    matriculation_key: "0123456789",
  };
  const course_id2 = await course_controller.create(create_course_dto);

  const create_professor_dto: CreateUserDTO = {
    name: professor.name,
    surname: professor.surname,
    email: professor.email,
    institution_id: professor.institution_id,
    password: professor.password,
    is_admin: professor.is_admin,
  };
  professor.id = await user_controller.create(create_professor_dto);
  console.log("\n\nSe crea el usuario profesor: \n");
  console.log(await user_controller.read_by_id(professor.id));

  const assign_professor_dto: AssignProfessorDTO = {
    user_id: professor.id,
    course_id: course.id,
  };

  const assign_professor_dto2: AssignProfessorDTO = {
    user_id: professor.id,
    course_id: course_id2,
  };
  const professor_x_course_id = await user_controller.assign_professor(
    assign_professor_dto
  );

  const user_x_course_controller = new UserXCourseController();
  const professor_x_course = await user_x_course_controller.read_by_id(
    professor_x_course_id
  );
}
