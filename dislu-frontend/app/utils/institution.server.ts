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
