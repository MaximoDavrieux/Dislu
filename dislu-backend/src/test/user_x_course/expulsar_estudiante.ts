import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import InstitutionController from "../../modules/institution/institution_controller.js";
import CourseController from "../../modules/course/course_controller.js";
import UserController from "../../modules/user/user_controller.js";

const institution_controller = new InstitutionController();
const course_controller = new CourseController();
const user_controller = new UserController();

const db = drizzle(process.env.DB_URL!);

async function main() {}
main();
