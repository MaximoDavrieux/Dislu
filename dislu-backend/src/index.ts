import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import InstitutionController from "./modules/institution/institution_controller.js";
import CourseController from "./modules/course/course_controller.js";
import { courses_table, users_table } from "./persistence/drizzle_orm/schema.js";
import { Course, CreateCourseDTO } from "./modules/course/models/course.js";
import {
  Institution,
  CreateInstitutionDTO,
} from "./modules/institution/models/institution.js";
import { CreateUserDTO } from "./modules/user/models/user.js";
import UserController from "./modules/user/user_controller.js";
import EnrollStudentDTO from "./modules/user/models/enroll_student_dto.js";
import ObjectStorage from "./persistence/object_storage/object_storage.js";
import { User } from "./modules/user/models/user.js";
import AssignProfessorDTO from "./modules/user/models/assign_professor_dto.js";
import UserXCourseController from "./modules/user_x_course/user_x_course_controller.js";
import { CreateModelDTO } from "./modules/model/models/model.js";
import ModelController from "./modules/model/model_controller.js";

const institution_controller = new InstitutionController();
const course_controller = new CourseController();
const user_controller = new UserController();

const db = drizzle(process.env.DB_URL!);
async function main() {
  const object_storage = new ObjectStorage();
  const create_institution_dto: CreateInstitutionDTO = { name: "UTN", domain: "frba.utn.edu.ar" };
  const institution_id = await institution_controller.create(
    create_institution_dto
  );
  console.log("Institution created %s", institution_id);

  const institution = await institution_controller.read_by_id(institution_id);
  console.log(institution);

  const create_course_dto: CreateCourseDTO = {
    institution_id: institution.id!,
    name: "curso",
    is_self_enrollment_allowed: true,
    matriculation_key: "a",
  };
  const course_id = await course_controller.create(create_course_dto);
  console.log("Course created %s", course_id);

  const course = await course_controller.read_by_id(course_id);
  console.log(course);


  /*
  
    const create_user_dto: CreateUserDTO = {
      name: "nico",
      surname: "garcia",
      institution_id: institution_id,
      email: "pepito2@gmail.com",
      password: "1234",
    };
    const user_id = await user_controller.create(create_user_dto);
    console.log("User created %s", user_id);
  
    await user_controller.login(create_user_dto.email, create_user_dto.password);
  
    const enroll_student_dto: EnrollStudentDTO = {
      user_id: user_id,
      course_id: course_id,
      matriculation_key: "a",
    };
  
    const student_enrollment = await user_controller.enroll(enroll_student_dto);
    console.log(student_enrollment);
  
  */
  const professor: User = {
    name: "Gabriela",
    surname: "Salem",
    email: "gsalem@frba.utn.edu.ar",
    institution_id: institution_id,
    password: "qwerty",
    id: "",
    created_at: new Date(),
    modified_at: new Date(),
    is_admin: true,
    banned: false,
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
  console.log("\n\nSe asigna el profesor al curso: \n");
  console.log(professor_x_course);
  const model_controller = new ModelController();
  const create_model_dto: CreateModelDTO = {
    name: "generate_subjects", //Las otras opciones son: "generate_questions", "generate_evaluation", "tutor"
    model: "gemini-2.5-flash-lite",
    description: "description",
    system_prompt:
      "Devolveme un JSON formado con el nombre y la descripción de los distintos temas que encontraste en el prompt. Va a tener el formate [{name, description}}",
    system_prompt_agg:
      "Vas a seguir las siguientes instrucciones del profesor: ",
  };
  const response = await model_controller.create(create_model_dto);
}

//main();

