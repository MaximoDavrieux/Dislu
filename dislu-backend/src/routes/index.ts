import { Router } from 'express';
import courseRouter from '../modules/course/courses_adapter.js';
import authRouter from '../routes/auth.js'
import userRouter from '../routes/userRoutes.js'
const router = Router();
//NOTE: Esto seguro no respeta el patron que queres seguir nico. (atte: Ciro)
router.use('/auth', authRouter);
router.use('/courses', courseRouter);
router.use('/user', userRouter);

export default router;
