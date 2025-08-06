import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import InstitutionController from "./modules/institution/institution_controller.js";
import CourseController from "./modules/course/course_controller.js";
import { courses_table } from "./persistence/schema.js";
import { Course, CreateCourseDTO } from "./modules/course/models/course.js";
import {
  Institution,
  CreateInstitutionDTO,
} from "./modules/institution/models/institution.js";

const institution_controller = new InstitutionController();
const course_controller = new CourseController();

const db = drizzle(process.env.DB_URL!);
async function main() {
  console.log(courses_table.$inferInsert);
  //type SelectUser = typeof courses_table.$inferInsert;

  const create_institution_dto: CreateInstitutionDTO = { name: "maxi_gay" };
  const institution_id = await institution_controller.create(
    create_institution_dto
  );
  console.log("Institution created %d", institution_id);

  const institution = await institution_controller.read_by_id(institution_id);
  console.log(institution);

  const create_course_dto: CreateCourseDTO = {
    institution_id: institution.id!,
    name: "courso",
  };
  const course_id = await course_controller.create(create_course_dto);
  console.log("Course created %d", course_id);

  const course = await course_controller.read_by_id(course_id);
  console.log(course);
}
main();
