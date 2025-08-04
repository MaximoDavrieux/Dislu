import 'dotenv/config';
import { courses_table, user_x_course_table, role_enum, users_table } from '../persistence/schema.js';
import { drizzle } from "drizzle-orm/node-postgres";
import { Router, Request, Response } from 'express';
import { eq, and, sql } from 'drizzle-orm';
import User from "../modules/user/user.js";
import { db } from '../dummy_db.js';
const router = Router();


router.post('/enroll', async (req: Request, res: Response) => {

    const { user_id, course_id, matriculation_key } = req.body;
    try {
        const result = await db.select().from(courses_table).where(and(eq(courses_table.course_id, course_id), eq(courses_table.matriculation_key, matriculation_key)));
        if (result.length > 0) {
            db.insert(user_x_course_table).values({ user_id, course_id, role: 'student' })
            res.json({ message: 'Matriculation succesful' });
        } else res.status(401).json({ error: 'The matriculation key is incorrect' });

    }
    catch (err) {
        console.error('Error on matriculation query', err);
        res.status(500).send('There was an error with the database while performing the matriculation');
    }
});
//WARNING: Esto de momento no es seguro porque no te chequea que el usuario que realiza la request sea el mismo de los datos que se envian
router.get('/me', async (req: Request, res: Response) => {
    try {
        const { userId } = req.params;
        console.log(parseInt(userId));
        const userData = await db.select().
            from(users_table).
            where(eq(users_table.user_id, parseInt(userId)));
        if (userData.length == 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json({ message: 'User data retrieved succesful', userData: userData[0] });
    }
    catch (err) {
        console.error('Error on fetching the user', err);
        res.status(500).send('There was an error with the database while getting the user data');
    }
});
export default router;
