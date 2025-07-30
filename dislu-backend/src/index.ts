import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { eq } from 'drizzle-orm';
import { usersTable } from './db/schema';

const db = drizzle(process.env.DB_URL!);
async function main() {
    const user: typeof usersTable.$inferInsert = {
        email: 'pepito@gmail.com',
        pass: '1234',
    };
    await db.insert(usersTable).values(user);
    console.log('New user created!')
    const users = await db.select().from(usersTable);
    console.log('Getting all users from the database: ', users)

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