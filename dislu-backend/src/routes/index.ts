import { Router } from "express";
import courseRouter from "../modules/course/course_adapter.js";
import userRouter from "../modules/user/user_adapter.js";
import roadmapRouter from "../modules/roadmap/roadmap_adapter.js";
import subjectRouter from "../modules/subject/subject_adapter.js";
import examRouter from "../modules/exam/exam_adapter.js";
import institutionRouter from "../modules/institution/institution_adapter.js";
import conversationRouter from "../modules/conversation/conversation_adapter.js";

const router = Router();
//NOTE: Esto seguro no respeta el patron que queres seguir nico. (atte: Ciro)
router.use("/courses", courseRouter);
router.use("/users", userRouter);
router.use("/institution", institutionRouter);
router.use("/roadmaps", roadmapRouter);
router.use("/subjects", subjectRouter);
router.use("/exams", examRouter);
router.use("/conversations", conversationRouter);
export default router;
