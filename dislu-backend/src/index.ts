import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";
import {
  courses_table,
  institutions_table,
  users_table,
} from "./persistence/schema.js";
import Course from "./modules/course/models/course.js";

const db = drizzle(process.env.DB_URL!);
async function main() {
  /*
  const user: typeof users_table.$inferInsert = {
    email: "pepito@gmail.com",
    pass: "1234",
  };
  const institution: typeof institutions_table.$inferInsert = {
    name: "Institu prueba",
  };
  const course: Course = new Course(
    description: "Curso prueba",
    institution_id: 1,
    matriculation_key: "1234",
  );

  await db.insert(users_table).values(user);
  console.log("New user created!");
  const users = await db.select().from(users_table);
  console.log("Getting all users from the database: ", users);
  await db.insert(institutions_table).values(institution);
  await db.insert(courses_table).values(course);

  /*await db
        .update(usersTable)
        .set({
            email: 'pepito1@gmail.com',
        })
        .where(eq(usersTable.email, user.email));
    console.log('User info updated!')
    await db.delete(usersTable).where(eq(usersTable.email, user.email));
    console.log('User deleted!')*/
}
main();
