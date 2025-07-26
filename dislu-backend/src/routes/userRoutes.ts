import { db } from "../db";
import { users } from "../db/schema";

const allUsers = await db.select().from(users);