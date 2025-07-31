import 'dotenv/config';
import { courses_table, user_x_course_table, role_enum } from '../persistence/schema.js';
import { drizzle } from "drizzle-orm/node-postgres";
import { Router, Request, Response } from 'express';
import { eq, and, sql } from 'drizzle-orm';
import User from "../modules/user/user.js";
const db = drizzle(process.env.DATABASE_URL!);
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

export default router;
