import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";

import UserController from "../../modules/user/user_controller.js";


const user_controller = new UserController();


const db = drizzle(process.env.DB_URL!);

async function main() {
}

main();