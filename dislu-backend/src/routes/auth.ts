import { Router, Request, Response } from "express";
import { users_table } from '../persistence/schema.js';
import { eq, and, sql } from 'drizzle-orm';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { db } from "../dummy_db.js";
import { verifyJWT } from "../utils/jwt-utils.js"
import { parse } from 'cookie';

//NOTE: Esto en el realese 4 se tiene que adaptar al Oauth. Hay que ver tambien cual es la diferencia

const router = Router();
router.post('/login', async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const result = await db.select().from(users_table).where(
            and(
                eq(users_table.email, email),
                eq(users_table.pass, password)
            )
        );
        //console.log(result[0].user_id);
        if (result.length > 0) {
            const token = jwt.sign({ userId: result[0].user_id }, process.env.JWT!, {
                expiresIn: '1h',
            });
            res.cookie('token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 60 * 60 * 1000, // 1 hour
            });
            res.json({ message: 'Logged in successfully', token });
        }
        else res.status(401).json({ error: 'Invalid credentials' });
    }
    catch (err) {
        console.error('Error on login query', err);
        res.status(500).
            send('There was an error with the database while performing the logging');
    }
});



router.get('/session', (req, res) => {
    console.log('Verificando sesion');
    //console.log(req);
    const userId = verifyJWT(req, res);
    console.log(userId);
    if (!userId) return res.sendStatus(401);
    res.json({ userId });
});

export default router;



