import { protectedFetch } from "./commons.server";

// === TIPOS NECESARIOS (Integrados en el servidor) ===

// Definición de las Métricas de un Subject
export type SubjectMetrics = {
  subject_id: string;
  subject_name: string;
  avg_completion_percentage: number;
  total_exams_generated: number;
  avg_score: number;
  active_students: number;
};

// Definición de las Métricas de un Roadmap
export type RoadmapMetrics = {
  roadmap_id: string;
  roadmap_name: string;
  avg_completion_percentage: number;
  total_exams_generated: number;
  avg_score: number;
  active_students: number;
  subjects: SubjectMetrics[];
};

// Nuevo tipo de datos para el dashboard a nivel de curso
export type CourseMetrics = {
  // 1. Métricas del Curso (Overview)
  course_overview: {
    total_students: number;
    total_exams_generated: number;
    total_subjects_created: number;
    course_name: string; // Para mostrarlo en el dashboard
  };

  // 2. Métrica de tendencia de progreso (Gráfico de línea)
  progress_trend: Array<{
    month: string; // 'YYYY-MM'
    progress_percentage: number; // Progreso promedio del curso
  }>;

  // 3. Métrica de distribución de nota (Gráfico de torta/barra)
  score_distribution: Array<{
    range: string; // Ej: '0-50', '51-70', '71-90', '91-100'
    student_count: number;
  }>;

  // 4. Métricas detalladas por Roadmaps (Roadmap, Subjects)
  roadmaps_data: RoadmapMetrics[];
};

// === DATOS DE MOCKEO ===

const mockMetrics: CourseMetrics = {
  course_overview: {
    course_name: "Introducción a las Redes Sociales",
    total_students: 125,
    total_exams_generated: 450,
    total_subjects_created: 18,
  },
  progress_trend: [
    { month: "2025-01", progress_percentage: 25.5 },
    { month: "2025-02", progress_percentage: 38.0 },
    { month: "2025-03", progress_percentage: 45.1 },
    { month: "2025-04", progress_percentage: 52.6 },
    { month: "2025-05", progress_percentage: 61.2 },
    { month: "2025-06", progress_percentage: 68.5 },
  ],
  score_distribution: [
    { range: "0-2", student_count: 8 },
    { range: "3-4", student_count: 15 },
    { range: "5-6", student_count: 32 },
    { range: "7-8", student_count: 45 },
    { range: "9-10", student_count: 25 },
  ],
  roadmaps_data: [
    {
      roadmap_id: "rm1",
      roadmap_name: "Fundamentos de Marketing Digital",
      avg_completion_percentage: 75.2,
      total_exams_generated: 210,
      avg_score: 8.2,
      active_students: 45,
      subjects: [
        {
          subject_id: "s1",
          subject_name: "Introducción al Funnel",
          avg_completion_percentage: 85.0,
          total_exams_generated: 70,
          avg_score: 8.5,
          active_students: 42,
        },
        {
          subject_id: "s2",
          subject_name: "SEO Básico",
          avg_completion_percentage: 65.5,
          total_exams_generated: 50,
          avg_score: 7.2,
          active_students: 38,
        },
        {
          subject_id: "s3",
          subject_name: "Publicidad en Facebook",
          avg_completion_percentage: 78.0,
          total_exams_generated: 90,
          avg_score: 8.9,
          active_students: 45,
        },
      ],
    },
    {
      roadmap_id: "rm2",
      roadmap_name: "Estrategias Avanzadas de Contenido",
      avg_completion_percentage: 62.8,
      total_exams_generated: 150,
      avg_score: 7.4,
      active_students: 38,
      subjects: [
        {
          subject_id: "s4",
          subject_name: "Content Mapping",
          avg_completion_percentage: 70.0,
          total_exams_generated: 60,
          avg_score: 7.8,
          active_students: 35,
        },
        {
          subject_id: "s5",
          subject_name: "Análisis de KPI",
          avg_completion_percentage: 55.0,
          total_exams_generated: 40,
          avg_score: 6.5,
          active_students: 30,
        },
        {
          subject_id: "s6",
          subject_name: "Viralidad y Tendencias",
          avg_completion_percentage: 68.0,
          total_exams_generated: 50,
          avg_score: 7.9,
          active_students: 38,
        },
      ],
    },
  ],
};

// === FUNCIONES AUXILIARES PARA LLAMAR A LOS ENDPOINTS ===

// Tipos para las respuestas del backend
interface RoadmapDataResponse {
  roadmap_id: string;
  roadmap_name: string;
  avg_completion_percentage: number;
  total_exams_generated: number;
  avg_score: number;
  active_students: number;
  subjects: {
    subject_id: string;
    subject_name: string;
    avg_completion_percentage: number;
    total_exams_generated: number;
    avg_score: number;
    active_students: number;
  }[];
}

async function getCourseInfo(request: Request, courseId: string) {
  const res = await protectedFetch(request, `api/courses/${courseId}`, "GET");
  if (!res.ok) {
    console.error(`Error fetching course info: ${res.status}`);
    return null;
  }
  const json = await res.json();
  return json;
}

async function getTotalStudents(request: Request, courseId: string) {
  const res = await protectedFetch(
    request,
    `api/courses/${courseId}/metrics/total_students`,
    "GET"
  );
  if (!res.ok) {
    console.error(`Error fetching total students: ${res.status}`);
    return 0;
  }
  const json = await res.json();
  return json.data || 0;
}

async function getGeneratedExams(request: Request, courseId: string) {
  const res = await protectedFetch(
    request,
    `api/courses/${courseId}/metrics/generated_exams`,
    "GET"
  );
  if (!res.ok) {
    console.error(`Error fetching generated exams: ${res.status}`);
    return 0;
  }
  const json = await res.json();
  return json.data || 0;
}

async function getGeneratedSubjects(request: Request, courseId: string) {
  const res = await protectedFetch(
    request,
    `api/courses/${courseId}/metrics/generated_subjects`,
    "GET"
  );
  if (!res.ok) {
    console.error(`Error fetching generated subjects: ${res.status}`);
    return 0;
  }
  const json = await res.json();
  return json.data || 0;
}

async function getRoadmapsData(request: Request, courseId: string) {
  const res = await protectedFetch(
    request,
    `api/courses/${courseId}/metrics/data`,
    "GET"
  );
  if (!res.ok) {
    console.error(`Error fetching roadmaps data: ${res.status}`);
    return [];
  }
  const json = await res.json();
  return json || [];
}
/*
async function getActivityTrend(request: Request, courseId: string) {
  const res = await protectedFetch(
    request,
    `api/courses/${courseId}/metrics/activity_trend`,
    "GET"
  );
  if (!res.ok) {
    console.error(`Error fetching activity trend: ${res.status}`);
    return [];
  }
  const json = await res.json();
  return json.data || [];
}
*/
async function getLearningProgressTrend(request: Request, courseId: string) {
  const res = await protectedFetch(
    request,
    `api/courses/${courseId}/metrics/learning_progress_trend`,
    "GET"
  );
  if (!res.ok) {
    console.error(`Error fetching learning progress trend: ${res.status}`);
    return [];
  }
  const json = await res.json();
  return json.data || [];
}

async function getScoreDistribution(request: Request, courseId: string) {
  const res = await protectedFetch(
    request,
    `api/courses/${courseId}/metrics/score_distribution`,
    "GET"
  );
  if (!res.ok) {
    console.error(`Error fetching score distribution: ${res.status}`);
    return [];
  }
  const json = await res.json();
  return json.data || [];
}

// === FUNCIÓN DEL SERVIDOR (LOADER) ===

export async function getCourseMetrics(
  request: Request,
  courseId: string
): Promise<CourseMetrics> {
  try {
    // Hacer todas las llamadas en paralelo
    const [
      courseInfo,
      totalStudents,
      totalExams,
      totalSubjects,
      roadmapsData,
      //activityTrend,
      learningProgressTrend,
      scoreDistribution,
    ] = await Promise.all([
      getCourseInfo(request, courseId),
      getTotalStudents(request, courseId),
      getGeneratedExams(request, courseId),
      getGeneratedSubjects(request, courseId),
      getRoadmapsData(request, courseId),
      //getActivityTrend(request, courseId),
      getLearningProgressTrend(request, courseId),
      getScoreDistribution(request, courseId),
    ]);

    return {
      course_overview: {
        course_name: courseInfo?.name || "Curso sin nombre",
        total_students: Number(totalStudents) || 0,
        total_exams_generated: Number(totalExams) || 0,
        total_subjects_created: Number(totalSubjects) || 0,
      },
      progress_trend:
        learningProgressTrend && learningProgressTrend.length > 0
          ? learningProgressTrend
          : [], // mockMetrics.progress_trend,
      score_distribution:
        scoreDistribution && scoreDistribution.length > 0
          ? scoreDistribution
          : [], // mockMetrics.score_distribution,
      roadmaps_data: roadmapsData.map((roadmap: RoadmapDataResponse) => ({
        roadmap_id: roadmap.roadmap_id,
        roadmap_name: roadmap.roadmap_name,
        avg_completion_percentage:
          Number(roadmap.avg_completion_percentage) || 0,
        total_exams_generated: Number(roadmap.total_exams_generated) || 0,
        avg_score: Number(roadmap.avg_score) || 0,
        active_students: Number(roadmap.active_students) || 0,
        subjects: roadmap.subjects.map((subject) => ({
          subject_id: subject.subject_id,
          subject_name: subject.subject_name,
          avg_completion_percentage:
            Number(subject.avg_completion_percentage) || 0,
          total_exams_generated: Number(subject.total_exams_generated) || 0,
          avg_score: Number(subject.avg_score) || 0,
          active_students: Number(subject.active_students) || 0,
        })),
      })),
    };
  } catch (error) {
    console.error("Error fetching course metrics:", error);
    // En caso de error, devolver datos mock
    return mockMetrics;
  }
}
