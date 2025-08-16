import { Router } from "express";
import courseRouter from "../modules/course/course_adapter.js";
import userRouter from "../modules/user/user_adapter.js";
import auth from "./auth.js"
const router = Router();
//NOTE: Esto seguro no respeta el patron que queres seguir nico. (atte: Ciro)
router.use("/courses", courseRouter);
router.use("/user", userRouter);
router.use("/auth", auth);

export default router;
