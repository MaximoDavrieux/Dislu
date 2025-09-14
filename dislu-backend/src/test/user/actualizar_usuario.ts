import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import InstitutionController from "../../modules/institution/institution_controller.js";
import CourseController from "../../modules/course/course_controller.js";
import { courses_table } from "../../persistence/drizzle_orm/schema.js";
import { Course, CreateCourseDTO } from "../../modules/course/models/course.js";
import {
  Institution,
  CreateInstitutionDTO,
} from "../../modules/institution/models/institution.js";
import { CreateUserDTO } from "../../modules/user/models/user.js";
import UserController from "../../modules/user/user_controller.js";
import EnrollStudentDTO from "../../modules/user/models/enroll_student_dto.js";
import ObjectStorage from "../../persistence/object_storage/object_storage.js";

const institution_controller = new InstitutionController();
const course_controller = new CourseController();
const user_controller = new UserController();

const db = drizzle(process.env.DB_URL!);

async function main() {}
main();
