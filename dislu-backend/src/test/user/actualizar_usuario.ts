import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";

import {ReasonPhrases, StatusCodes} from "http-status-codes";
import UserController from "../../modules/user/user_controller.js";
import {HTTPError} from "../../modules/shared/error/http_error.js";
import {User} from "../../modules/user/models/user.js";
import {users_table} from "../../persistence/drizzle_orm/schema.js";


const user_controller = new UserController();


const db = drizzle(process.env.DB_URL!);

async function main() {
}

main();