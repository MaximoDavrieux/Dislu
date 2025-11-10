import { Id } from "../../shared/utils/types.js";

export type InstitutionMetrics = {
  // Overview general
  total_users: number;
  total_courses: number;
  total_roadmaps: number;

  // Métricas de estudiantes
  students: {
    total_students: number;
    avg_learning_progress: number; // Porcentaje 0-100
    avg_exams_per_student: number;
    avg_score: number; // Escala del sistema (ej: 0-10)
  };

  // Métricas de profesores
  professors: {
    total_professors: number;
    avg_courses_per_professor: number;
    total_subjects_created: number;
    avg_roadmaps_per_professor: number;
  };

  // Métricas de cursos
  courses: {
    total_courses: number;
    avg_professors_per_course: number;
    avg_students_per_course: number;
    avg_roadmaps_per_course: number;
  };

  // Métricas de actividad
  activity: {
    total_conversations: number;
    total_exams_taken: number;
    total_study_materials: number;
    avg_messages_per_conversation: number;
  };

  // Datos para gráficos
  charts: {
    activity_trend: Array<{
      month: string;
      exams: number;
      conversations: number;
      materials: number;
    }>;
    learning_progress_trend: Array<{
      month: string;
      progress: number;
    }>;
    top_courses: Array<{
      course: string;
      students: number;
      exams: number;
    }>;
  };
};

export type GetInstitutionMetricsDTO = {
  institution_id: Id;
};
