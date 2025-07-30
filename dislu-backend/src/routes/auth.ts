import { Router, Request, Response } from "express";
import pool from '../dummy_db.js'
import {drizzle} from "drizzle-orm/node-postgres";
import { usersTable } from '../db/schema';
import { eq, and, sql } from 'drizzle-orm';

const db = drizzle(process.env.DATABASE_URL!);

//NOTE: Esto en el realese 4 se tiene que adaptar al Oauth. Hay que ver tambien cual es la diferencia
//Esto estaria bueno agregarle JWT para auntenticarse

const router = Router();
router.post('/login', async (req: Request, res: Response) => {
    const { email, password } = req.body;
    // Perform login logic
    try {
        //const result = await pool.query('SELECT userid FROM USERS WHERE email= $1 and pass= $2', [email.trim(), password.trim()]);
        const result = await db.select().from(usersTable).where(
            and(
                eq(usersTable.email, email),
                eq(usersTable.pass, password)
            )
        );
        console.log(result[0].userid);
        if (result.length > 0) res.json({ message: 'Logged in successfully', userid: result[0].userid, });
        else res.status(401).json({ error: 'Invalid credentials' });
    }
    catch (err) {
        console.error('Error on login query', err);
        res.status(500).send('There was an error with the database while performing the logging');
    }
});

export default router;



