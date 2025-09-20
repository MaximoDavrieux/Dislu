import { Router } from "express";
import courseRouter from "../modules/course/course_adapter.js";
import userRouter from "../modules/user/user_adapter.js";
import institutionRouter from "../modules/institution/institution_adapter.js"
const router = Router();
//NOTE: Esto seguro no respeta el patron que queres seguir nico. (atte: Ciro)
router.use("/courses", courseRouter);
router.use("/users", userRouter);
router.use("/institution", institutionRouter);

export default router;
