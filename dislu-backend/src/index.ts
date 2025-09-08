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

const institution_controller = new InstitutionController();
const course_controller = new CourseController();
const user_controller = new UserController();

const db = drizzle(process.env.DB_URL!);
async function main() {
  const object_storage = await new ObjectStorage();
  const create_institution_dto: CreateInstitutionDTO = { name: "nico_gay" };
  const institution_id = await institution_controller.create(
    create_institution_dto
  );
  console.log("Institution created %s", institution_id);

  const institution = await institution_controller.read_by_id(institution_id);
  console.log(institution);

  const create_course_dto: CreateCourseDTO = {
    institution_id: institution.id!,
    name: "courso2",
    is_self_enrollment_allowed: true,
    matriculation_key: "a",
  };
  const course_id = await course_controller.create(create_course_dto);
  console.log("Course created %s", course_id);

  const course = await course_controller.read_by_id(course_id);
  console.log(course);

  const create_user_dto: CreateUserDTO = {
    name: "nico",
    surname: "puto",
    institution_id: institution_id,
    email: "pepito2@gmail.com",
    password: "1234",
  };

  const user_id = await user_controller.create(create_user_dto);
  console.log("User created %s", user_id);

  await user_controller.login(create_user_dto.email, create_user_dto.password);

  /*
  const enroll_student_dto: EnrollStudentDTO = {
    user_id: user_id,
    course_id: course_id,
    matriculation_key: "a",
  };
  const student_enrollment = await user_controller.enroll(enroll_student_dto);
  console.log(student_enrollment);
   */
}

//main();
