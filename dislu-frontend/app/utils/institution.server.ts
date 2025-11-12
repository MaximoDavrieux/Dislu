import { checkErrorOnFetch, protectedFetch } from "./commons.server";
export async function fetchInstitutions(request: Request) {
  const res = await protectedFetch(request, "api/institution/data", "GET");

  console.log(res);
  return res;
}

export async function checkInstitutionAdmin(request: Request) {
  console.log("Checking");
  const res = await protectedFetch(request, "api/institution/admin", "GET");
  const checkedRes = await checkErrorOnFetch(res, {
    403: "No tienes autorizacion para administrar la institucion",
  });
  return checkedRes;
}
//NOTE: Este serian las metricas
export async function fetchInstitutionData(request: Request) {
  const res = await protectedFetch(request, "api/institution/info", "GET");
  const checkedRes = await checkErrorOnFetch(res, {});
  return checkedRes;
}


//NOTE: Se agrega 
export async function fetchInstitutionUsers(request: Request) {
  const res = await protectedFetch(request, "api/institution/users", "GET");
  const checkedRes = await checkErrorOnFetch(res, {
    403: "No tienes autorizacion para crear un curso",
  });
  return checkedRes;
}

export async function fetchInstitutionCourses(request: Request) {
  const res = await protectedFetch(request, "api/institution/courses", "GET");
  return res;
}

//--------------------------------------------------------------------------------------------------

export async function getTotalUsers(request: Request, institution_id: string) {
  const res = await protectedFetch(
    request,
    `api/institution/${institution_id}/metrics/total_users`,
    "GET"
  );
  const json = await res.json();
  return json.data;
}

export async function getTotalCourses(
  request: Request,
  institution_id: string
) {
  const res = await protectedFetch(
    request,
    `api/institution/${institution_id}/metrics/total_courses`,
    "GET"
  );
  const json = await res.json();
  return json.data;
}

export async function getTotalRoadmaps(
  request: Request,
  institution_id: string
) {
  const res = await protectedFetch(
    request,
    `api/institution/${institution_id}/metrics/total_roadmaps`,
    "GET"
  );
  const json = await res.json();
  return json.data;
}

export async function getTotalStudents(
  request: Request,
  institution_id: string
) {
  const res = await protectedFetch(
    request,
    `api/institution/${institution_id}/metrics/total_students`,
    "GET"
  );
  const json = await res.json();
  return json.data;
}

export async function getAverageProgress(
  request: Request,
  institution_id: string
) {
  const res = await protectedFetch(
    request,
    `api/institution/${institution_id}/metrics/average_progress`,
    "GET"
  );
  const json = await res.json();
  return json.data;
}

export async function getTotalExams(request: Request, institution_id: string) {
  const res = await protectedFetch(
    request,
    `api/institution/${institution_id}/metrics/total_exams`,
    "GET"
  );
  const json = await res.json();
  return json.data;
}

export async function getTotalProfessors(
  request: Request,
  institution_id: string
) {
  const res = await protectedFetch(
    request,
    `api/institution/${institution_id}/metrics/total_professors`,
    "GET"
  );
  const json = await res.json();
  return json.data;
}

export async function getTotalProfessorAsignation(
  request: Request,
  institution_id: string
) {
  const res = await protectedFetch(
    request,
    `api/institution/${institution_id}/metrics/total_professors_assignation`,
    "GET"
  );
  const json = await res.json();
  return json.data;
}

export async function getTotalSubjects(
  request: Request,
  institution_id: string
) {
  const res = await protectedFetch(
    request,
    `api/institution/${institution_id}/metrics/total_subjects`,
    "GET"
  );
  const json = await res.json();
  return json.data;
}

export async function getTotalConversations(
  request: Request,
  institution_id: string
) {
  const res = await protectedFetch(
    request,
    `api/institution/${institution_id}/metrics/total_conversations`,
    "GET"
  );
  const json = await res.json();
  return json.data;
}

export async function getTotalMessages(
  request: Request,
  institution_id: string
) {
  const res = await protectedFetch(
    request,
    `api/institution/${institution_id}/metrics/total_messages`,
    "GET"
  );
  const json = await res.json();
  return json.data;
}

export async function getTopActiveCourses(
  request: Request,
  institution_id: string
) {
  const res = await protectedFetch(
    request,
    `api/institution/${institution_id}/metrics/top_active_courses`,
    "GET"
  );
  const json = await res.json();
  return json.data;
}

export async function getActivityTrend(
  request: Request,
  institution_id: string
) {
  const res = await protectedFetch(
    request,
    `api/institution/${institution_id}/metrics/activity_trend`,
    "GET"
  );
  const json = await res.json();
  return json.data;
}

export async function getLearningProgressTrend(
  request: Request,
  institution_id: string
) {
  const res = await protectedFetch(
    request,
    `api/institution/${institution_id}/metrics/learning_progress_trend`,
    "GET"
  );
  const json = await res.json();
  return json.data;
}

export async function getMetrics(request: Request) {
  const adminCheck = await checkInstitutionAdmin(request);
  const adminData = await adminCheck.json();
  const institution_id = adminData.id;

  const [
    total_users,
    total_courses,
    total_roadmaps,
    total_students,
    average_progress,
    total_exams,
    total_professors,
    total_professors_assignation,
    total_subjects,
    total_conversations,
    total_messages,
    top_active_courses,
    activity_trend,
    learning_progress_trend,
  ] = await Promise.all([
    getTotalUsers(request, institution_id),
    getTotalCourses(request, institution_id),
    getTotalRoadmaps(request, institution_id),
    getTotalStudents(request, institution_id),
    getAverageProgress(request, institution_id),
    getTotalExams(request, institution_id),
    getTotalProfessors(request, institution_id),
    getTotalProfessorAsignation(request, institution_id),
    getTotalSubjects(request, institution_id),
    getTotalConversations(request, institution_id),
    getTotalMessages(request, institution_id),
    getTopActiveCourses(request, institution_id),
    getActivityTrend(request, institution_id),
    getLearningProgressTrend(request, institution_id),
  ]);

  // Helper function para evitar divisiones por 0 y valores null
  const safeDivide = (numerator: number, denominator: number): number => {
    // Convertir a número explícitamente (pueden ser Decimal de Postgres)
    const num = Number(numerator);
    const den = Number(denominator);

    // Verificar si son números válidos y el denominador no es 0
    if (isNaN(num) || isNaN(den) || den === 0) return 0;

    return num / den;
  };

  const metrics = {
    total_users: total_users || 0,
    total_courses: total_courses || 0,
    total_roadmaps: total_roadmaps || 0,
    students: {
      total_students: total_students || 0,
      avg_learning_progress: average_progress || 0,
      avg_exams_per_student: safeDivide(total_exams, total_students),
    },
    professors: {
      total_professors: total_professors || 0,
      avg_courses_per_professor: safeDivide(
        total_professors_assignation,
        total_professors
      ),
      total_subjects_created: total_subjects || 0,
    },
    courses: {
      avg_students_per_course: safeDivide(total_students, total_courses),
      avg_professors_per_course: safeDivide(total_professors, total_courses),
      avg_roadmaps_per_course: safeDivide(total_roadmaps, total_courses),
    },
    activity: {
      total_conversations: total_conversations || 0,
      total_exams_taken: total_exams || 0,
      avg_messages_per_conversation: safeDivide(
        total_messages,
        total_conversations
      ),
    },
    topCoursesData: top_active_courses,
    activityTrendData: activity_trend,
    learningProgressTrendData: learning_progress_trend,
  };

  return new Response(JSON.stringify(metrics), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

export function getMetricsMock() {
  const mockMetrics = {
    total_users: 450,
    total_courses: 28,
    total_roadmaps: 85,
    students: {
      total_students: 385,
      avg_learning_progress: 67.5,
      avg_exams_per_student: 12.3,
      avg_score: 7.8,
    },
    professors: {
      total_professors: 65,
      avg_courses_per_professor: 2.4,
      total_subjects_created: 342,
      avg_roadmaps_per_professor: 4.2,
    },
    courses: {
      total_courses: 28,
      avg_professors_per_course: 2.1,
      avg_students_per_course: 13.8,
      avg_roadmaps_per_course: 3.0,
    },
    activity: {
      total_conversations: 1247,
      total_exams_taken: 4738,
      total_study_materials: 456,
      avg_messages_per_conversation: 8.5,
    },
  };

  const activityTrendData = [
    { month: "Ene", exams: 320, conversations: 85, materials: 28 },
    { month: "Feb", exams: 412, conversations: 102, materials: 35 },
    { month: "Mar", exams: 498, conversations: 128, materials: 42 },
    { month: "Abr", exams: 585, conversations: 145, materials: 51 },
    { month: "May", exams: 672, conversations: 168, materials: 58 },
    { month: "Jun", exams: 734, conversations: 189, materials: 67 },
  ];

  const learningProgressData = [
    { month: "Ene", progress: 45.2 },
    { month: "Feb", progress: 52.8 },
    { month: "Mar", progress: 58.3 },
    { month: "Abr", progress: 61.7 },
    { month: "May", progress: 65.4 },
    { month: "Jun", progress: 67.5 },
  ];

  const topCoursesData = [
    { course: "Programación I", students: 45, exams: 234, activity: 234 / 45 },
    { course: "Matemática", students: 38, exams: 198, activity: 198 / 38 },
    { course: "Física", students: 32, exams: 176, activity: 176 / 32 },
    { course: "Química", students: 28, exams: 145, activity: 145 / 28 },
    { course: "Inglés", students: 25, exams: 132, activity: 132 / 25 },
  ];

  const userDistributionData = [
    { name: "Estudiantes", value: 385, color: "hsl(var(--chart-1))" },
    { name: "Profesores", value: 65, color: "hsl(var(--chart-2))" },
  ];

  return {
    metrics: mockMetrics,
    activityTrendData,
    learningProgressData,
    topCoursesData,
    userDistributionData,
  };
}
