import {
    courses_table,
    exam_table,
    roadmap_table,
    student_profesor_view,
    student_x_subject_table,
    subject_table,
    user_x_course_table,
    users_table,
    conversation_table,
    learning_progress_table,
    exam_question_table,
} from "../../persistence/drizzle_orm/schema.js";
import Repository from "../shared/repository.js";
import { and, count, eq, sql, avg, countDistinct, sum } from "drizzle-orm";
import { CourseUser } from "./models/course.js";
import { Id } from "../shared/utils/types.js";

// ---- NUEVO: Tipos necesarios para evitar TS7053 ----
type ScoreRange = "0-2" | "3-4" | "5-6" | "7-8" | "9-10";

type ScoreDistribution = Record<ScoreRange, number>;
// -----------------------------------------------------

class CourseRepository extends Repository<typeof courses_table> {
    table = courses_table;
    views = {
        students_professors: student_profesor_view,
    };

    public async getCourseUsers(
        course_id: string
    ): Promise<CourseUser[] | undefined> {
        try {
            const users = await this.db
                .select()
                .from(this.views.students_professors)
                .where(
                    and(
                        eq(this.views.students_professors.course_id, course_id),
                        eq(this.views.students_professors.banned, false)
                    )
                );

            return users;
        } catch (error: unknown) {
            console.error("Failed to get users from course" + course_id);
            return undefined;
        }
    }

    async get_total_students(id: Id): Promise<any> {
        const [total] = await this.db
            .select({ data: count() })
            .from(user_x_course_table)
            .innerJoin(
                courses_table,
                eq(user_x_course_table.course_id, courses_table.id)
            )
            .where(
                and(eq(courses_table.id, id), eq(user_x_course_table.role, "STUDENT"))
            );

        return total;
    }

    async count_generated_exams(id: Id): Promise<any> {
        const [total] = await this.db
            .select({ data: count() })
            .from(exam_table)
            .innerJoin(
                student_x_subject_table,
                eq(exam_table.student_x_subject_id, student_x_subject_table.id)
            )
            .innerJoin(
                user_x_course_table,
                eq(user_x_course_table.id, student_x_subject_table.student_id)
            )
            .innerJoin(
                courses_table,
                eq(user_x_course_table.course_id, courses_table.id)
            )
            .where(
                and(eq(courses_table.id, id), eq(user_x_course_table.role, "STUDENT"))
            );

        return total;
    }

    async count_generated_subjects(id: Id): Promise<any> {
        const [total] = await this.db
            .select({ data: count() })
            .from(subject_table)
            .innerJoin(roadmap_table, eq(subject_table.roadmap_id, roadmap_table.id))
            .where(eq(roadmap_table.course_id, id));

        return total;
    }

    // ---------------------------------------------------
    // LEARNING TREND (modificado solo para tipado)
    // ---------------------------------------------------
    async get_learning_progress_trend(id: Id): Promise<any> {
        const perStudentPerMonth = await this.db
            .select({
                month: sql<string>`TO_CHAR(${learning_progress_table.modified_at}, 'YYYY-MM')`,
                student_id: student_x_subject_table.student_id,
                avg_completion: avg(learning_progress_table.completition_level),
            })
            .from(learning_progress_table)
            .innerJoin(
                student_x_subject_table,
                eq(
                    learning_progress_table.student_x_subject_id,
                    student_x_subject_table.id
                )
            )
            .innerJoin(
                user_x_course_table,
                eq(student_x_subject_table.student_id, user_x_course_table.id)
            )
            .where(
                and(
                    eq(user_x_course_table.course_id, id),
                    eq(user_x_course_table.role, "STUDENT")
                )
            )
            .groupBy(
                sql`TO_CHAR(${learning_progress_table.modified_at}, 'YYYY-MM')`,
                student_x_subject_table.student_id
            );

        const grouped: Record<string, number[]> = {};

        for (const row of perStudentPerMonth) {
            if (!grouped[row.month]) grouped[row.month] = [];
            grouped[row.month].push(Number(row.avg_completion));
        }

        const results = Object.entries(grouped)
            .map(([month, arr]) => ({
                month,
                progress_percentage: arr.reduce((a, b) => a + b, 0) / arr.length,
            }))
            .sort((a, b) => (a.month < b.month ? -1 : 1))
            .slice(-6);

        return results;
    }

    // ---------------------------------------------------
    // SCORE DISTRIBUTION (cambio de tipado sin tocar lógica)
    // ---------------------------------------------------
    async get_score_distribution(id: Id): Promise<any> {
        const examScores = await this.db
            .select({
                score: sql<number>`AVG(${exam_question_table.score}) * 10`,
            })
            .from(exam_table)
            .innerJoin(
                exam_question_table,
                eq(exam_table.id, exam_question_table.exam_id)
            )
            .innerJoin(
                student_x_subject_table,
                eq(exam_table.student_x_subject_id, student_x_subject_table.id)
            )
            .innerJoin(
                user_x_course_table,
                eq(student_x_subject_table.student_id, user_x_course_table.id)
            )
            .where(
                and(
                    eq(user_x_course_table.course_id, id),
                    eq(user_x_course_table.role, "STUDENT")
                )
            )
            .groupBy(exam_table.id);

        // ---- Ahora tipado correctamente ----
        const distribution: ScoreDistribution = {
            "0-2": 0,
            "3-4": 0,
            "5-6": 0,
            "7-8": 0,
            "9-10": 0,
        };

        examScores.forEach((exam) => {
            const score = Number(exam.score);

            if (score >= 0 && score < 3) {
                distribution["0-2"]++;
            } else if (score >= 3 && score < 5) {
                distribution["3-4"]++;
            } else if (score >= 5 && score < 7) {
                distribution["5-6"]++;
            } else if (score >= 7 && score < 9) {
                distribution["7-8"]++;
            } else if (score >= 9 && score <= 10) {
                distribution["9-10"]++;
            }
        });

        const results = [
            { range: "0-2", student_count: distribution["0-2"] },
            { range: "3-4", student_count: distribution["3-4"] },
            { range: "5-6", student_count: distribution["5-6"] },
            { range: "7-8", student_count: distribution["7-8"] },
            { range: "9-10", student_count: distribution["9-10"] },
        ];

        return results;
    }
}

export default CourseRepository;
