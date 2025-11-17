import { drizzle } from "drizzle-orm/node-postgres";
import {
    user_x_course_table,
    roadmap_table,
    subject_table,
    study_material_table,
    exam_table,
    exam_question_table,
    learning_progress_table,
    student_x_subject_table,
} from "../../persistence/drizzle_orm/schema.js";
import { and, eq, sql } from "drizzle-orm";
import {CourseMetrics} from "./models/course_metrics";
import { getDbConnection } from "../../persistence/drizzle_orm/db.js";

class CourseMetricsRepository {
    private db;

    constructor() {
        this.db = getDbConnection();
    }

    async get_course_metrics(course_id: string): Promise<CourseMetrics> {
        try {
            // 1️⃣ Cantidad total de estudiantes
            const [studentsRow] = await this.db
                .select({ total_students: sql<number>`CAST(COUNT(*) AS INTEGER)` })
                .from(user_x_course_table)
                .where(
                    and(
                        eq(user_x_course_table.course_id, course_id),
                        eq(user_x_course_table.role, "STUDENT")
                    )
                );
            const total_students = Number(studentsRow?.total_students ?? 0);

            // 2️⃣ Cantidad de roadmaps
            const [roadmapsRow] = await this.db
                .select({ total_roadmaps: sql<number>`CAST(COUNT(*) AS INTEGER)` })
                .from(roadmap_table)
                .where(eq(roadmap_table.course_id, course_id));
            const total_roadmaps = Number(roadmapsRow?.total_roadmaps ?? 0);

            // 3️⃣ Cantidad de temas
            const [subjectsRow] = await this.db
                .select({ total_subjects: sql<number>`CAST(COUNT(*) AS INTEGER)` })
                .from(subject_table)
                .leftJoin(roadmap_table, eq(subject_table.roadmap_id, roadmap_table.id))
                .where(eq(roadmap_table.course_id, course_id));
            const total_subjects = Number(subjectsRow?.total_subjects ?? 0);

            // 4️⃣ Materiales de estudio
            const [materialsRow] = await this.db
                .select({ total_materials: sql<number>`CAST(COUNT(*) AS INTEGER)` })
                .from(study_material_table)
                .leftJoin(roadmap_table, eq(study_material_table.roadmap_id, roadmap_table.id))
                .where(eq(roadmap_table.course_id, course_id));
            const total_materials = Number(materialsRow?.total_materials ?? 0);

            // 5️⃣ Evaluaciones totales
            const [examsRow] = await this.db
                .select({ total_exams: sql<number>`CAST(COUNT(*) AS INTEGER)` })
                .from(exam_table)
                .leftJoin(student_x_subject_table, eq(exam_table.student_x_subject_id, student_x_subject_table.id))
                .leftJoin(user_x_course_table, eq(student_x_subject_table.student_id, user_x_course_table.user_id)) // 👈 corregido
                .where(eq(user_x_course_table.course_id, course_id));
            const total_exams = Number(examsRow?.total_exams ?? 0);

            // 6️⃣ Promedio de progreso
            const [progressRow] = await this.db
                .select({ avg_progress: sql<number>`AVG(${learning_progress_table.completition_level})` })
                .from(learning_progress_table)
                .leftJoin(student_x_subject_table, eq(learning_progress_table.student_x_subject_id, student_x_subject_table.id))
                .leftJoin(user_x_course_table, eq(student_x_subject_table.student_id, user_x_course_table.user_id))
                .where(eq(user_x_course_table.course_id, course_id));
            const avg_progress = Number(progressRow?.avg_progress ?? 0);

            // 7️⃣ Promedio de puntaje del curso
            const [scoreRow] = await this.db
                .select({ avg_score: sql<number>`AVG(${exam_question_table.score})` })
                .from(exam_question_table)
                .leftJoin(exam_table, eq(exam_question_table.exam_id, exam_table.id))
                .leftJoin(student_x_subject_table, eq(exam_table.student_x_subject_id, student_x_subject_table.id))
                .leftJoin(user_x_course_table, eq(student_x_subject_table.student_id, user_x_course_table.user_id))
                .where(eq(user_x_course_table.course_id, course_id));
            const avg_score = Number(scoreRow?.avg_score ?? 0);

            // 8️⃣ Distribución de progreso por tema
            const subjects_progress =
                (await this.db
                    .select({
                        subject_name: subject_table.name,
                        avg_progress: sql<number>`AVG(${learning_progress_table.completition_level})`,
                    })
                    .from(subject_table)
                    .leftJoin(student_x_subject_table, eq(subject_table.id, student_x_subject_table.subject_id))
                    .leftJoin(learning_progress_table, eq(learning_progress_table.student_x_subject_id, student_x_subject_table.id))
                    .leftJoin(roadmap_table, eq(subject_table.roadmap_id, roadmap_table.id))
                    .where(eq(roadmap_table.course_id, course_id))
                    .groupBy(subject_table.name)) ?? [];

            return {
                course_id,
                total_students,
                total_roadmaps,
                total_subjects,
                total_materials,
                total_exams,
                avg_progress,
                avg_score,
                subjects_progress,
            };
        } catch (error) {
            console.error("Error calculating course metrics:", error);
            throw error;
        }
    }
}

export default CourseMetricsRepository;
