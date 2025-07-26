import { Router } from 'express';
import courseRouter from '../modules/course/course_adapter.js';

const router = Router();

router.use('/courses', courseRouter);

export default router;
