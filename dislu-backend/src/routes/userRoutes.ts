import 'dotenv/config';
import { usersTable } from '../persistence/schema';
import {drizzle} from "drizzle-orm/node-postgres";

const db = drizzle(process.env.DATABASE_URL!);

async function main(){
    const users = await db.select().from(usersTable);
}