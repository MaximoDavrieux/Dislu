import { Router } from "express";
import courseRouter from "../modules/course/course_adapter.js";
import userRouter from "../modules/user/user_adapter.js";
import roadmapRouter from "../modules/roadmap/roadmap_adapter.js";
import subjectRouter from "../modules/subject/subject_adapter.js";
import examRouter from "../modules/exam/exam_adapter.js";
import institutionRouter from "../modules/institution/institution_adapter.js";
import conversationRouter from "../modules/conversation/conversation_adapter.js";
import courseMetricsRouter from "../modules/course_metrics/course_metrics_adapter.js";
import user_x_courseRouter from "../modules/user_x_course/user_x_course_adapter.js";
import connectorRouter from "../modules/connector/connector_adapter.js";

const router = Router();

// NOTE: Esto seguro no respeta el patrón que querés seguir nico. (atte: Ciro)
router.use("/courses", courseRouter);
router.use("/users", userRouter);
router.use("/institution", institutionRouter);
router.use("/roadmaps", roadmapRouter);
router.use("/subjects", subjectRouter);
router.use("/exams", examRouter);
router.use("/conversations", conversationRouter);
router.use("/course_metrics", courseMetricsRouter);
router.use("/user_x_course", user_x_courseRouter);
router.use("/connector", connectorRouter);

export default router;
