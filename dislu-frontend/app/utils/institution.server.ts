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

export async function fetchInstitutionUsers(request: Request) {
  const res = await protectedFetch(request, "api/institution/users", "GET");
  return res;
}

export async function fetchInstitutionCourses(request: Request) {
  const res = await protectedFetch(request, "api/institution/courses", "GET");
  return res;
}

/**
 * Obtiene las métricas generales de la institución para el dashboard
 * Requiere que el usuario sea administrador de la institución
 */
export async function fetchInstitutionMetrics(request: Request) {
  const res = await protectedFetch(request, "api/institution/metrics", "GET");
  const checkedRes = await checkErrorOnFetch(res, {
    403: "No tienes autorización para ver las métricas de la institución",
    404: "No se encontraron métricas para la institución",
  });
  return checkedRes;
}

export async function fetchOverviewMetrics(request: Request) {
  const res = await protectedFetch(
    request,
    "api/institution/metrics/overview",
    "GET"
  );
  const checkedRes = await checkErrorOnFetch(res, {
    403: "No tienes autorización para ver las métricas",
    404: "No se encontraron métricas",
  });
  return checkedRes;
}

export async function fetchStudentsMetrics(request: Request) {
  const res = await protectedFetch(
    request,
    "api/institution/metrics/students",
    "GET"
  );
  const checkedRes = await checkErrorOnFetch(res, {
    403: "No tienes autorización para ver las métricas",
    404: "No se encontraron métricas",
  });
  return checkedRes;
}

export async function fetchProfessorsMetrics(request: Request) {
  const res = await protectedFetch(
    request,
    "api/institution/metrics/professors",
    "GET"
  );
  const checkedRes = await checkErrorOnFetch(res, {
    403: "No tienes autorización para ver las métricas",
    404: "No se encontraron métricas",
  });
  return checkedRes;
}

export async function fetchCoursesMetrics(request: Request) {
  const res = await protectedFetch(
    request,
    "api/institution/metrics/courses",
    "GET"
  );
  const checkedRes = await checkErrorOnFetch(res, {
    403: "No tienes autorización para ver las métricas",
    404: "No se encontraron métricas",
  });
  return checkedRes;
}

export async function fetchActivityMetrics(request: Request) {
  const res = await protectedFetch(
    request,
    "api/institution/metrics/activity",
    "GET"
  );
  const checkedRes = await checkErrorOnFetch(res, {
    403: "No tienes autorización para ver las métricas",
    404: "No se encontraron métricas",
  });
  return checkedRes;
}

export async function fetchActivityTrend(request: Request) {
  const res = await protectedFetch(
    request,
    "api/institution/metrics/charts/activity-trend",
    "GET"
  );
  const checkedRes = await checkErrorOnFetch(res, {
    403: "No tienes autorización para ver las métricas",
    404: "No se encontraron métricas",
  });
  return checkedRes;
}

export async function fetchLearningProgressTrend(request: Request) {
  const res = await protectedFetch(
    request,
    "api/institution/metrics/charts/learning-progress-trend",
    "GET"
  );
  const checkedRes = await checkErrorOnFetch(res, {
    403: "No tienes autorización para ver las métricas",
    404: "No se encontraron métricas",
  });
  return checkedRes;
}

export async function fetchTopCourses(request: Request) {
  const res = await protectedFetch(
    request,
    "api/institution/metrics/charts/top-courses",
    "GET"
  );
  const checkedRes = await checkErrorOnFetch(res, {
    403: "No tienes autorización para ver las métricas",
    404: "No se encontraron métricas",
  });
  return checkedRes;
}
