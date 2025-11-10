import { drizzle } from "drizzle-orm/node-postgres";
import {
  users_table,
  courses_table,
  user_x_course_table,
  roadmap_table,
  subject_table,
  study_material_table,
  exam_table,
  exam_question_table,
  learning_progress_table,
  student_x_subject_table,
  conversation_table,
  message_table,
} from "../../persistence/drizzle_orm/schema.js";
import { and, eq, sql, count } from "drizzle-orm";
import { InstitutionMetrics } from "./models/institution_metrics.js";
import { Id } from "../shared/utils/types.js";

class MetricsRepository {
  private db;

  constructor() {
    this.db = drizzle(process.env.DB_URL!);
  }

  async get_overview_metrics(institution_id: Id) {
    try {
      // Total de Usuarios
      const [usersRow] = await this.db
        .select({ total_users: sql<number>`CAST(COUNT(*) AS INTEGER)` })
        .from(users_table)
        .where(eq(users_table.institution_id, institution_id));
      const total_users = Number(usersRow?.total_users ?? 0);

      // Total de Cursos
      const [coursesRow] = await this.db
        .select({ total_courses: sql<number>`CAST(COUNT(*) AS INTEGER)` })
        .from(courses_table)
        .where(eq(courses_table.institution_id, institution_id));
      const total_courses = Number(coursesRow?.total_courses ?? 0);

      // Total de Roadmaps
      const [roadmapsRow] = await this.db
        .select({ total_roadmaps: sql<number>`CAST(COUNT(*) AS INTEGER)` })
        .from(roadmap_table)
        .leftJoin(courses_table, eq(roadmap_table.course_id, courses_table.id))
        .where(eq(courses_table.institution_id, institution_id));
      const total_roadmaps = Number(roadmapsRow?.total_roadmaps ?? 0);

      return {
        total_users,
        total_courses,
        total_roadmaps,
      };
    } catch (error) {
      console.error("Error calculating overview metrics:", error);
      throw error;
    }
  }

  async get_students_metrics(institution_id: Id) {
    try {
      // Total de Estudiantes
      const [studentsRow] = await this.db
        .select({
          total_students: sql<number>`CAST(COUNT(DISTINCT ${user_x_course_table.user_id}) AS INTEGER)`,
        })
        .from(user_x_course_table)
        .leftJoin(
          courses_table,
          eq(user_x_course_table.course_id, courses_table.id)
        )
        .where(
          and(
            eq(courses_table.institution_id, institution_id),
            eq(user_x_course_table.role, "STUDENT")
          )
        );
      const total_students = Number(studentsRow?.total_students ?? 0);

      // Promedio de Progreso de Estudiantes
      const [progressRow] = await this.db
        .select({
          avg_learning_progress: sql<number>`AVG(${learning_progress_table.completition_level})`,
        })
        .from(learning_progress_table)
        .leftJoin(
          student_x_subject_table,
          eq(
            learning_progress_table.student_x_subject_id,
            student_x_subject_table.id
          )
        )
        .leftJoin(
          user_x_course_table,
          eq(student_x_subject_table.student_id, user_x_course_table.id)
        )
        .leftJoin(
          courses_table,
          eq(user_x_course_table.course_id, courses_table.id)
        )
        .where(eq(courses_table.institution_id, institution_id));
      const avg_learning_progress = Number(
        progressRow?.avg_learning_progress ?? 0
      );

      // Promedio de Exámenes por Estudiante
      const [examsPerStudentRow] = await this.db
        .select({
          avg_exams_per_student: sql<number>`
                        CAST(COUNT(${exam_table.id}) AS FLOAT) / 
                        NULLIF(COUNT(DISTINCT ${user_x_course_table.user_id}), 0)
                    `,
        })
        .from(exam_table)
        .leftJoin(
          student_x_subject_table,
          eq(exam_table.student_x_subject_id, student_x_subject_table.id)
        )
        .leftJoin(
          user_x_course_table,
          eq(student_x_subject_table.student_id, user_x_course_table.id)
        )
        .leftJoin(
          courses_table,
          eq(user_x_course_table.course_id, courses_table.id)
        )
        .where(eq(courses_table.institution_id, institution_id));
      const avg_exams_per_student = Number(
        examsPerStudentRow?.avg_exams_per_student ?? 0
      );

      // Promedio de Score de Exámenes
      const [scoreRow] = await this.db
        .select({ avg_score: sql<number>`AVG(${exam_question_table.score})` })
        .from(exam_question_table)
        .leftJoin(exam_table, eq(exam_question_table.exam_id, exam_table.id))
        .leftJoin(
          student_x_subject_table,
          eq(exam_table.student_x_subject_id, student_x_subject_table.id)
        )
        .leftJoin(
          user_x_course_table,
          eq(student_x_subject_table.student_id, user_x_course_table.id)
        )
        .leftJoin(
          courses_table,
          eq(user_x_course_table.course_id, courses_table.id)
        )
        .where(
          and(
            eq(courses_table.institution_id, institution_id),
            sql`${exam_question_table.score} IS NOT NULL`
          )
        );
      const avg_score = Number(scoreRow?.avg_score ?? 0);

      return {
        total_students,
        avg_learning_progress: Math.round(avg_learning_progress * 10) / 10,
        avg_exams_per_student: Math.round(avg_exams_per_student * 10) / 10,
        avg_score: Math.round(avg_score * 10) / 10,
      };
    } catch (error) {
      console.error("Error calculating students metrics:", error);
      throw error;
    }
  }

  async get_professors_metrics(institution_id: Id) {
    try {
      // Total de Profesores
      const [professorsRow] = await this.db
        .select({
          total_professors: sql<number>`CAST(COUNT(DISTINCT ${user_x_course_table.user_id}) AS INTEGER)`,
        })
        .from(user_x_course_table)
        .leftJoin(
          courses_table,
          eq(user_x_course_table.course_id, courses_table.id)
        )
        .where(
          and(
            eq(courses_table.institution_id, institution_id),
            eq(user_x_course_table.role, "PROFESSOR")
          )
        );
      const total_professors = Number(professorsRow?.total_professors ?? 0);

      // Promedio de Cursos por Profesor
      const [coursesPerProfRow] = await this.db
        .select({
          avg_courses_per_professor: sql<number>`
                        CAST(COUNT(DISTINCT ${user_x_course_table.course_id}) AS FLOAT) / 
                        NULLIF(COUNT(DISTINCT ${user_x_course_table.user_id}), 0)
                    `,
        })
        .from(user_x_course_table)
        .leftJoin(
          courses_table,
          eq(user_x_course_table.course_id, courses_table.id)
        )
        .where(
          and(
            eq(courses_table.institution_id, institution_id),
            eq(user_x_course_table.role, "PROFESSOR")
          )
        );
      const avg_courses_per_professor = Number(
        coursesPerProfRow?.avg_courses_per_professor ?? 0
      );

      // Total de Subjects Creados
      const [subjectsRow] = await this.db
        .select({
          total_subjects_created: sql<number>`CAST(COUNT(${subject_table.id}) AS INTEGER)`,
        })
        .from(subject_table)
        .leftJoin(roadmap_table, eq(subject_table.roadmap_id, roadmap_table.id))
        .leftJoin(courses_table, eq(roadmap_table.course_id, courses_table.id))
        .where(eq(courses_table.institution_id, institution_id));
      const total_subjects_created = Number(
        subjectsRow?.total_subjects_created ?? 0
      );

      // Promedio de Roadmaps por Profesor
      const [roadmapsPerProfRow] = await this.db
        .select({
          avg_roadmaps_per_professor: sql<number>`
                        CAST(COUNT(DISTINCT ${roadmap_table.id}) AS FLOAT) / 
                        NULLIF(COUNT(DISTINCT ${user_x_course_table.user_id}), 0)
                    `,
        })
        .from(roadmap_table)
        .leftJoin(courses_table, eq(roadmap_table.course_id, courses_table.id))
        .leftJoin(
          user_x_course_table,
          and(
            eq(user_x_course_table.course_id, courses_table.id),
            eq(user_x_course_table.role, "PROFESSOR")
          )
        )
        .where(eq(courses_table.institution_id, institution_id));
      const avg_roadmaps_per_professor = Number(
        roadmapsPerProfRow?.avg_roadmaps_per_professor ?? 0
      );

      return {
        total_professors,
        avg_courses_per_professor:
          Math.round(avg_courses_per_professor * 10) / 10,
        total_subjects_created,
        avg_roadmaps_per_professor:
          Math.round(avg_roadmaps_per_professor * 10) / 10,
      };
    } catch (error) {
      console.error("Error calculating professors metrics:", error);
      throw error;
    }
  }

  async get_courses_metrics(institution_id: Id) {
    try {
      // Total de Cursos
      const [coursesRow] = await this.db
        .select({ total_courses: sql<number>`CAST(COUNT(*) AS INTEGER)` })
        .from(courses_table)
        .where(eq(courses_table.institution_id, institution_id));
      const total_courses = Number(coursesRow?.total_courses ?? 0);

      // Promedio de Profesores por Curso
      const [profsPerCourseRow] = await this.db
        .select({
          avg_professors_per_course: sql<number>`
                        CAST(COUNT(DISTINCT ${user_x_course_table.user_id}) AS FLOAT) / 
                        NULLIF(COUNT(DISTINCT ${courses_table.id}), 0)
                    `,
        })
        .from(courses_table)
        .leftJoin(
          user_x_course_table,
          and(
            eq(user_x_course_table.course_id, courses_table.id),
            eq(user_x_course_table.role, "PROFESSOR")
          )
        )
        .where(eq(courses_table.institution_id, institution_id));
      const avg_professors_per_course = Number(
        profsPerCourseRow?.avg_professors_per_course ?? 0
      );

      // Promedio de Estudiantes por Curso
      const [studentsPerCourseRow] = await this.db
        .select({
          avg_students_per_course: sql<number>`
                        CAST(COUNT(DISTINCT ${user_x_course_table.user_id}) AS FLOAT) / 
                        NULLIF(COUNT(DISTINCT ${courses_table.id}), 0)
                    `,
        })
        .from(courses_table)
        .leftJoin(
          user_x_course_table,
          and(
            eq(user_x_course_table.course_id, courses_table.id),
            eq(user_x_course_table.role, "STUDENT")
          )
        )
        .where(eq(courses_table.institution_id, institution_id));
      const avg_students_per_course = Number(
        studentsPerCourseRow?.avg_students_per_course ?? 0
      );

      // Promedio de Roadmaps por Curso
      const [roadmapsPerCourseRow] = await this.db
        .select({
          avg_roadmaps_per_course: sql<number>`
                        CAST(COUNT(${roadmap_table.id}) AS FLOAT) / 
                        NULLIF(COUNT(DISTINCT ${courses_table.id}), 0)
                    `,
        })
        .from(courses_table)
        .leftJoin(roadmap_table, eq(roadmap_table.course_id, courses_table.id))
        .where(eq(courses_table.institution_id, institution_id));
      const avg_roadmaps_per_course = Number(
        roadmapsPerCourseRow?.avg_roadmaps_per_course ?? 0
      );

      return {
        total_courses,
        avg_professors_per_course:
          Math.round(avg_professors_per_course * 10) / 10,
        avg_students_per_course: Math.round(avg_students_per_course * 10) / 10,
        avg_roadmaps_per_course: Math.round(avg_roadmaps_per_course * 10) / 10,
      };
    } catch (error) {
      console.error("Error calculating courses metrics:", error);
      throw error;
    }
  }

  async get_activity_metrics(institution_id: Id) {
    try {
      // Total de Conversaciones
      const [conversationsRow] = await this.db
        .select({
          total_conversations: sql<number>`CAST(COUNT(${conversation_table.id}) AS INTEGER)`,
        })
        .from(conversation_table)
        .leftJoin(
          user_x_course_table,
          eq(conversation_table.user_id, user_x_course_table.id)
        )
        .leftJoin(
          courses_table,
          eq(user_x_course_table.course_id, courses_table.id)
        )
        .where(eq(courses_table.institution_id, institution_id));
      const total_conversations = Number(
        conversationsRow?.total_conversations ?? 0
      );

      // Total de Exámenes Tomados
      const [examsTakenRow] = await this.db
        .select({
          total_exams_taken: sql<number>`CAST(COUNT(${exam_table.id}) AS INTEGER)`,
        })
        .from(exam_table)
        .leftJoin(
          student_x_subject_table,
          eq(exam_table.student_x_subject_id, student_x_subject_table.id)
        )
        .leftJoin(
          user_x_course_table,
          eq(student_x_subject_table.student_id, user_x_course_table.id)
        )
        .leftJoin(
          courses_table,
          eq(user_x_course_table.course_id, courses_table.id)
        )
        .where(eq(courses_table.institution_id, institution_id));
      const total_exams_taken = Number(examsTakenRow?.total_exams_taken ?? 0);

      // Total de Materiales de Estudio
      const [materialsRow] = await this.db
        .select({
          total_study_materials: sql<number>`CAST(COUNT(${study_material_table.id}) AS INTEGER)`,
        })
        .from(study_material_table)
        .leftJoin(
          roadmap_table,
          eq(study_material_table.roadmap_id, roadmap_table.id)
        )
        .leftJoin(courses_table, eq(roadmap_table.course_id, courses_table.id))
        .where(eq(courses_table.institution_id, institution_id));
      const total_study_materials = Number(
        materialsRow?.total_study_materials ?? 0
      );

      // Promedio de Mensajes por Conversación
      const [messagesRow] = await this.db
        .select({
          avg_messages_per_conversation: sql<number>`
                        CAST(COUNT(${message_table.id}) AS FLOAT) / 
                        NULLIF(COUNT(DISTINCT ${conversation_table.id}), 0)
                    `,
        })
        .from(message_table)
        .leftJoin(
          conversation_table,
          eq(message_table.conversation_id, conversation_table.id)
        )
        .leftJoin(
          user_x_course_table,
          eq(conversation_table.user_id, user_x_course_table.id)
        )
        .leftJoin(
          courses_table,
          eq(user_x_course_table.course_id, courses_table.id)
        )
        .where(eq(courses_table.institution_id, institution_id));
      const avg_messages_per_conversation = Number(
        messagesRow?.avg_messages_per_conversation ?? 0
      );

      return {
        total_conversations,
        total_exams_taken,
        total_study_materials,
        avg_messages_per_conversation:
          Math.round(avg_messages_per_conversation * 10) / 10,
      };
    } catch (error) {
      console.error("Error calculating activity metrics:", error);
      throw error;
    }
  }

  async get_activity_trend(institution_id: Id) {
    try {
      // Tendencia de Actividad Mensual (últimos 6 meses)
      const activity_trend = await this.db.execute(sql`
                WITH months AS (
                    SELECT
                        DATE_TRUNC('month', CURRENT_DATE - INTERVAL '5 months') + (n || ' months')::INTERVAL AS month_date
                    FROM generate_series(0, 5) n
                )
                SELECT
                    TO_CHAR(m.month_date, 'Mon') as month,
                    COALESCE(COUNT(DISTINCT e.id), 0)::INTEGER as exams,
                    COALESCE(COUNT(DISTINCT conv.id), 0)::INTEGER as conversations,
                    COALESCE(COUNT(DISTINCT sm.id), 0)::INTEGER as materials
                FROM months m
                LEFT JOIN exam e ON DATE_TRUNC('month', e.created_at) = m.month_date
                    AND e.student_x_subject_id IN (
                        SELECT sxs.id FROM student_x_subject sxs
                        INNER JOIN user_x_course uxc ON sxs.student_id = uxc.id
                        INNER JOIN courses c ON uxc.course_id = c.id
                        WHERE c.institution_id = ${institution_id}
                    )
                LEFT JOIN conversation conv ON DATE_TRUNC('month', conv.created_at) = m.month_date
                    AND conv.user_id IN (
                        SELECT uxc.id FROM user_x_course uxc
                        INNER JOIN courses c ON uxc.course_id = c.id
                        WHERE c.institution_id = ${institution_id}
                    )
                LEFT JOIN study_material sm ON DATE_TRUNC('month', sm.created_at) = m.month_date
                    AND sm.roadmap_id IN (
                        SELECT r.id FROM roadmap r
                        INNER JOIN courses c ON r.course_id = c.id
                        WHERE c.institution_id = ${institution_id}
                    )
                GROUP BY m.month_date
                ORDER BY m.month_date
            `);

      return (activity_trend.rows as any[]).map((row) => ({
        month: row.month,
        exams: Number(row.exams),
        conversations: Number(row.conversations),
        materials: Number(row.materials),
      }));
    } catch (error) {
      console.error("Error calculating activity trend:", error);
      throw error;
    }
  }

  async get_learning_progress_trend(institution_id: Id) {
    try {
      // Tendencia de Progreso de Aprendizaje (últimos 6 meses)
      const learning_progress_trend = await this.db.execute(sql`
                WITH months AS (
                    SELECT
                        DATE_TRUNC('month', CURRENT_DATE - INTERVAL '5 months') + (n || ' months')::INTERVAL AS month_date
                    FROM generate_series(0, 5) n
                )
                SELECT
                    TO_CHAR(m.month_date, 'Mon') as month,
                    COALESCE(AVG(lp.completition_level), 0)::NUMERIC(10,1) as progress
                FROM months m
                LEFT JOIN learning_progress lp ON DATE_TRUNC('month', lp.created_at) = m.month_date
                    AND lp.student_x_subject_id IN (
                        SELECT sxs.id FROM student_x_subject sxs
                        INNER JOIN user_x_course uxc ON sxs.student_id = uxc.id
                        INNER JOIN courses c ON uxc.course_id = c.id
                        WHERE c.institution_id = ${institution_id}
                    )
                GROUP BY m.month_date
                ORDER BY m.month_date
            `);

      return (learning_progress_trend.rows as any[]).map((row) => ({
        month: row.month,
        progress: Number(row.progress),
      }));
    } catch (error) {
      console.error("Error calculating learning progress trend:", error);
      throw error;
    }
  }

  async get_top_courses(institution_id: Id) {
    try {
      // Top 5 Cursos Más Activos
      const top_courses = await this.db.execute(sql`
                SELECT
                    c.name as course,
                    COUNT(DISTINCT uxc.user_id) FILTER (WHERE uxc.role = 'STUDENT')::INTEGER as students,
                    COUNT(DISTINCT e.id)::INTEGER as exams
                FROM courses c
                LEFT JOIN user_x_course uxc ON c.id = uxc.course_id
                LEFT JOIN student_x_subject sxs ON uxc.id = sxs.student_id
                LEFT JOIN exam e ON sxs.id = e.student_x_subject_id
                WHERE c.institution_id = ${institution_id}
                GROUP BY c.id, c.name
                ORDER BY students DESC, exams DESC
                LIMIT 5
            `);

      return (top_courses.rows as any[]).map((row) => ({
        course: row.course,
        students: Number(row.students),
        exams: Number(row.exams),
      }));
    } catch (error) {
      console.error("Error calculating top courses:", error);
      throw error;
    }
  }

  async get_institution_metrics(
    institution_id: Id
  ): Promise<InstitutionMetrics> {
    try {
      // Total de Usuarios
      const [usersRow] = await this.db
        .select({ total_users: sql<number>`CAST(COUNT(*) AS INTEGER)` })
        .from(users_table)
        .where(eq(users_table.institution_id, institution_id));
      const total_users = Number(usersRow?.total_users ?? 0);

      // Total de Cursos
      const [coursesRow] = await this.db
        .select({ total_courses: sql<number>`CAST(COUNT(*) AS INTEGER)` })
        .from(courses_table)
        .where(eq(courses_table.institution_id, institution_id));
      const total_courses = Number(coursesRow?.total_courses ?? 0);

      // Total de Roadmaps
      const [roadmapsRow] = await this.db
        .select({ total_roadmaps: sql<number>`CAST(COUNT(*) AS INTEGER)` })
        .from(roadmap_table)
        .leftJoin(courses_table, eq(roadmap_table.course_id, courses_table.id))
        .where(eq(courses_table.institution_id, institution_id));
      const total_roadmaps = Number(roadmapsRow?.total_roadmaps ?? 0);

      // Total de Estudiantes
      const [studentsRow] = await this.db
        .select({
          total_students: sql<number>`CAST(COUNT(DISTINCT ${user_x_course_table.user_id}) AS INTEGER)`,
        })
        .from(user_x_course_table)
        .leftJoin(
          courses_table,
          eq(user_x_course_table.course_id, courses_table.id)
        )
        .where(
          and(
            eq(courses_table.institution_id, institution_id),
            eq(user_x_course_table.role, "STUDENT")
          )
        );
      const total_students = Number(studentsRow?.total_students ?? 0);

      // Promedio de Progreso de Estudiantes
      const [progressRow] = await this.db
        .select({
          avg_learning_progress: sql<number>`AVG(${learning_progress_table.completition_level})`,
        })
        .from(learning_progress_table)
        .leftJoin(
          student_x_subject_table,
          eq(
            learning_progress_table.student_x_subject_id,
            student_x_subject_table.id
          )
        )
        .leftJoin(
          user_x_course_table,
          eq(student_x_subject_table.student_id, user_x_course_table.id)
        )
        .leftJoin(
          courses_table,
          eq(user_x_course_table.course_id, courses_table.id)
        )
        .where(eq(courses_table.institution_id, institution_id));
      const avg_learning_progress = Number(
        progressRow?.avg_learning_progress ?? 0
      );

      // Promedio de Exámenes por Estudiante
      const [examsPerStudentRow] = await this.db
        .select({
          avg_exams_per_student: sql<number>`
                        CAST(COUNT(${exam_table.id}) AS FLOAT) / 
                        NULLIF(COUNT(DISTINCT ${user_x_course_table.user_id}), 0)
                    `,
        })
        .from(exam_table)
        .leftJoin(
          student_x_subject_table,
          eq(exam_table.student_x_subject_id, student_x_subject_table.id)
        )
        .leftJoin(
          user_x_course_table,
          eq(student_x_subject_table.student_id, user_x_course_table.id)
        )
        .leftJoin(
          courses_table,
          eq(user_x_course_table.course_id, courses_table.id)
        )
        .where(eq(courses_table.institution_id, institution_id));
      const avg_exams_per_student = Number(
        examsPerStudentRow?.avg_exams_per_student ?? 0
      );

      // Promedio de Score de Exámenes
      const [scoreRow] = await this.db
        .select({ avg_score: sql<number>`AVG(${exam_question_table.score})` })
        .from(exam_question_table)
        .leftJoin(exam_table, eq(exam_question_table.exam_id, exam_table.id))
        .leftJoin(
          student_x_subject_table,
          eq(exam_table.student_x_subject_id, student_x_subject_table.id)
        )
        .leftJoin(
          user_x_course_table,
          eq(student_x_subject_table.student_id, user_x_course_table.id)
        )
        .leftJoin(
          courses_table,
          eq(user_x_course_table.course_id, courses_table.id)
        )
        .where(
          and(
            eq(courses_table.institution_id, institution_id),
            sql`${exam_question_table.score} IS NOT NULL`
          )
        );
      const avg_score = Number(scoreRow?.avg_score ?? 0);

      // Total de Profesores
      const [professorsRow] = await this.db
        .select({
          total_professors: sql<number>`CAST(COUNT(DISTINCT ${user_x_course_table.user_id}) AS INTEGER)`,
        })
        .from(user_x_course_table)
        .leftJoin(
          courses_table,
          eq(user_x_course_table.course_id, courses_table.id)
        )
        .where(
          and(
            eq(courses_table.institution_id, institution_id),
            eq(user_x_course_table.role, "PROFESSOR")
          )
        );
      const total_professors = Number(professorsRow?.total_professors ?? 0);

      // Promedio de Cursos por Profesor
      const [coursesPerProfRow] = await this.db
        .select({
          avg_courses_per_professor: sql<number>`
                        CAST(COUNT(DISTINCT ${user_x_course_table.course_id}) AS FLOAT) / 
                        NULLIF(COUNT(DISTINCT ${user_x_course_table.user_id}), 0)
                    `,
        })
        .from(user_x_course_table)
        .leftJoin(
          courses_table,
          eq(user_x_course_table.course_id, courses_table.id)
        )
        .where(
          and(
            eq(courses_table.institution_id, institution_id),
            eq(user_x_course_table.role, "PROFESSOR")
          )
        );
      const avg_courses_per_professor = Number(
        coursesPerProfRow?.avg_courses_per_professor ?? 0
      );

      // Total de Subjects Creados
      const [subjectsRow] = await this.db
        .select({
          total_subjects_created: sql<number>`CAST(COUNT(${subject_table.id}) AS INTEGER)`,
        })
        .from(subject_table)
        .leftJoin(roadmap_table, eq(subject_table.roadmap_id, roadmap_table.id))
        .leftJoin(courses_table, eq(roadmap_table.course_id, courses_table.id))
        .where(eq(courses_table.institution_id, institution_id));
      const total_subjects_created = Number(
        subjectsRow?.total_subjects_created ?? 0
      );

      // Promedio de Roadmaps por Profesor
      const [roadmapsPerProfRow] = await this.db
        .select({
          avg_roadmaps_per_professor: sql<number>`
                        CAST(COUNT(DISTINCT ${roadmap_table.id}) AS FLOAT) / 
                        NULLIF(COUNT(DISTINCT ${user_x_course_table.user_id}), 0)
                    `,
        })
        .from(roadmap_table)
        .leftJoin(courses_table, eq(roadmap_table.course_id, courses_table.id))
        .leftJoin(
          user_x_course_table,
          and(
            eq(user_x_course_table.course_id, courses_table.id),
            eq(user_x_course_table.role, "PROFESSOR")
          )
        )
        .where(eq(courses_table.institution_id, institution_id));
      const avg_roadmaps_per_professor = Number(
        roadmapsPerProfRow?.avg_roadmaps_per_professor ?? 0
      );

      // Promedio de Profesores por Curso
      const [profsPerCourseRow] = await this.db
        .select({
          avg_professors_per_course: sql<number>`
                        CAST(COUNT(DISTINCT ${user_x_course_table.user_id}) AS FLOAT) / 
                        NULLIF(COUNT(DISTINCT ${courses_table.id}), 0)
                    `,
        })
        .from(courses_table)
        .leftJoin(
          user_x_course_table,
          and(
            eq(user_x_course_table.course_id, courses_table.id),
            eq(user_x_course_table.role, "PROFESSOR")
          )
        )
        .where(eq(courses_table.institution_id, institution_id));
      const avg_professors_per_course = Number(
        profsPerCourseRow?.avg_professors_per_course ?? 0
      );

      // Promedio de Estudiantes por Curso
      const [studentsPerCourseRow] = await this.db
        .select({
          avg_students_per_course: sql<number>`
                        CAST(COUNT(DISTINCT ${user_x_course_table.user_id}) AS FLOAT) / 
                        NULLIF(COUNT(DISTINCT ${courses_table.id}), 0)
                    `,
        })
        .from(courses_table)
        .leftJoin(
          user_x_course_table,
          and(
            eq(user_x_course_table.course_id, courses_table.id),
            eq(user_x_course_table.role, "STUDENT")
          )
        )
        .where(eq(courses_table.institution_id, institution_id));
      const avg_students_per_course = Number(
        studentsPerCourseRow?.avg_students_per_course ?? 0
      );

      // Promedio de Roadmaps por Curso
      const [roadmapsPerCourseRow] = await this.db
        .select({
          avg_roadmaps_per_course: sql<number>`
                        CAST(COUNT(${roadmap_table.id}) AS FLOAT) / 
                        NULLIF(COUNT(DISTINCT ${courses_table.id}), 0)
                    `,
        })
        .from(courses_table)
        .leftJoin(roadmap_table, eq(roadmap_table.course_id, courses_table.id))
        .where(eq(courses_table.institution_id, institution_id));
      const avg_roadmaps_per_course = Number(
        roadmapsPerCourseRow?.avg_roadmaps_per_course ?? 0
      );

      // Total de Conversaciones
      const [conversationsRow] = await this.db
        .select({
          total_conversations: sql<number>`CAST(COUNT(${conversation_table.id}) AS INTEGER)`,
        })
        .from(conversation_table)
        .leftJoin(
          user_x_course_table,
          eq(conversation_table.user_id, user_x_course_table.id)
        )
        .leftJoin(
          courses_table,
          eq(user_x_course_table.course_id, courses_table.id)
        )
        .where(eq(courses_table.institution_id, institution_id));
      const total_conversations = Number(
        conversationsRow?.total_conversations ?? 0
      );

      // Total de Exámenes Tomados
      const [examsTakenRow] = await this.db
        .select({
          total_exams_taken: sql<number>`CAST(COUNT(${exam_table.id}) AS INTEGER)`,
        })
        .from(exam_table)
        .leftJoin(
          student_x_subject_table,
          eq(exam_table.student_x_subject_id, student_x_subject_table.id)
        )
        .leftJoin(
          user_x_course_table,
          eq(student_x_subject_table.student_id, user_x_course_table.id)
        )
        .leftJoin(
          courses_table,
          eq(user_x_course_table.course_id, courses_table.id)
        )
        .where(eq(courses_table.institution_id, institution_id));
      const total_exams_taken = Number(examsTakenRow?.total_exams_taken ?? 0);

      // Total de Materiales de Estudio
      const [materialsRow] = await this.db
        .select({
          total_study_materials: sql<number>`CAST(COUNT(${study_material_table.id}) AS INTEGER)`,
        })
        .from(study_material_table)
        .leftJoin(
          roadmap_table,
          eq(study_material_table.roadmap_id, roadmap_table.id)
        )
        .leftJoin(courses_table, eq(roadmap_table.course_id, courses_table.id))
        .where(eq(courses_table.institution_id, institution_id));
      const total_study_materials = Number(
        materialsRow?.total_study_materials ?? 0
      );

      // Promedio de Mensajes por Conversación
      const [messagesRow] = await this.db
        .select({
          avg_messages_per_conversation: sql<number>`
                        CAST(COUNT(${message_table.id}) AS FLOAT) / 
                        NULLIF(COUNT(DISTINCT ${conversation_table.id}), 0)
                    `,
        })
        .from(message_table)
        .leftJoin(
          conversation_table,
          eq(message_table.conversation_id, conversation_table.id)
        )
        .leftJoin(
          user_x_course_table,
          eq(conversation_table.user_id, user_x_course_table.id)
        )
        .leftJoin(
          courses_table,
          eq(user_x_course_table.course_id, courses_table.id)
        )
        .where(eq(courses_table.institution_id, institution_id));
      const avg_messages_per_conversation = Number(
        messagesRow?.avg_messages_per_conversation ?? 0
      );

      // Tendencia de Actividad Mensual (últimos 6 meses)
      const activity_trend = await this.db.execute(sql`
                WITH months AS (
                    SELECT
                        DATE_TRUNC('month', CURRENT_DATE - INTERVAL '5 months') + (n || ' months')::INTERVAL AS month_date
                    FROM generate_series(0, 5) n
                )
                SELECT
                    TO_CHAR(m.month_date, 'Mon') as month,
                    COALESCE(COUNT(DISTINCT e.id), 0)::INTEGER as exams,
                    COALESCE(COUNT(DISTINCT conv.id), 0)::INTEGER as conversations,
                    COALESCE(COUNT(DISTINCT sm.id), 0)::INTEGER as materials
                FROM months m
                LEFT JOIN exam e ON DATE_TRUNC('month', e.created_at) = m.month_date
                    AND e.student_x_subject_id IN (
                        SELECT sxs.id FROM student_x_subject sxs
                        INNER JOIN user_x_course uxc ON sxs.student_id = uxc.id
                        INNER JOIN courses c ON uxc.course_id = c.id
                        WHERE c.institution_id = ${institution_id}
                    )
                LEFT JOIN conversation conv ON DATE_TRUNC('month', conv.created_at) = m.month_date
                    AND conv.user_id IN (
                        SELECT uxc.id FROM user_x_course uxc
                        INNER JOIN courses c ON uxc.course_id = c.id
                        WHERE c.institution_id = ${institution_id}
                    )
                LEFT JOIN study_material sm ON DATE_TRUNC('month', sm.created_at) = m.month_date
                    AND sm.roadmap_id IN (
                        SELECT r.id FROM roadmap r
                        INNER JOIN courses c ON r.course_id = c.id
                        WHERE c.institution_id = ${institution_id}
                    )
                GROUP BY m.month_date
                ORDER BY m.month_date
            `);

      // Tendencia de Progreso de Aprendizaje (últimos 6 meses)
      const learning_progress_trend = await this.db.execute(sql`
                WITH months AS (
                    SELECT
                        DATE_TRUNC('month', CURRENT_DATE - INTERVAL '5 months') + (n || ' months')::INTERVAL AS month_date
                    FROM generate_series(0, 5) n
                )
                SELECT
                    TO_CHAR(m.month_date, 'Mon') as month,
                    COALESCE(AVG(lp.completition_level), 0)::NUMERIC(10,1) as progress
                FROM months m
                LEFT JOIN learning_progress lp ON DATE_TRUNC('month', lp.created_at) = m.month_date
                    AND lp.student_x_subject_id IN (
                        SELECT sxs.id FROM student_x_subject sxs
                        INNER JOIN user_x_course uxc ON sxs.student_id = uxc.id
                        INNER JOIN courses c ON uxc.course_id = c.id
                        WHERE c.institution_id = ${institution_id}
                    )
                GROUP BY m.month_date
                ORDER BY m.month_date
            `);

      // Top 5 Cursos Más Activos
      const top_courses = await this.db.execute(sql`
                SELECT
                    c.name as course,
                    COUNT(DISTINCT uxc.user_id) FILTER (WHERE uxc.role = 'STUDENT')::INTEGER as students,
                    COUNT(DISTINCT e.id)::INTEGER as exams
                FROM courses c
                LEFT JOIN user_x_course uxc ON c.id = uxc.course_id
                LEFT JOIN student_x_subject sxs ON uxc.id = sxs.student_id
                LEFT JOIN exam e ON sxs.id = e.student_x_subject_id
                WHERE c.institution_id = ${institution_id}
                GROUP BY c.id, c.name
                ORDER BY students DESC, exams DESC
                LIMIT 5
            `);

      return {
        total_users,
        total_courses,
        total_roadmaps,
        students: {
          total_students,
          avg_learning_progress: Math.round(avg_learning_progress * 10) / 10,
          avg_exams_per_student: Math.round(avg_exams_per_student * 10) / 10,
          avg_score: Math.round(avg_score * 10) / 10,
        },
        professors: {
          total_professors,
          avg_courses_per_professor:
            Math.round(avg_courses_per_professor * 10) / 10,
          total_subjects_created,
          avg_roadmaps_per_professor:
            Math.round(avg_roadmaps_per_professor * 10) / 10,
        },
        courses: {
          total_courses,
          avg_professors_per_course:
            Math.round(avg_professors_per_course * 10) / 10,
          avg_students_per_course:
            Math.round(avg_students_per_course * 10) / 10,
          avg_roadmaps_per_course:
            Math.round(avg_roadmaps_per_course * 10) / 10,
        },
        activity: {
          total_conversations,
          total_exams_taken,
          total_study_materials,
          avg_messages_per_conversation:
            Math.round(avg_messages_per_conversation * 10) / 10,
        },
        charts: {
          activity_trend: (activity_trend.rows as any[]).map((row) => ({
            month: row.month,
            exams: Number(row.exams),
            conversations: Number(row.conversations),
            materials: Number(row.materials),
          })),
          learning_progress_trend: (learning_progress_trend.rows as any[]).map(
            (row) => ({
              month: row.month,
              progress: Number(row.progress),
            })
          ),
          top_courses: (top_courses.rows as any[]).map((row) => ({
            course: row.course,
            students: Number(row.students),
            exams: Number(row.exams),
          })),
        },
      };
    } catch (error) {
      console.error("Error calculating institution metrics:", error);
      throw error;
    }
  }
}

export default MetricsRepository;
