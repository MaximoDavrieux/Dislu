import { protectedFetch, checkErrorOnFetch, getApiUrl } from "./commons.server";

export async function fetchUserData(request: Request): Promise<Response> {
  const res = await protectedFetch(request, "api/users/data", "GET");
  return res;
}

export async function banInstitutionUser(
  request: Request,
  userId: string
): Promise<Response> {
  const res = await protectedFetch(
    request,
    `api/institution/users/${userId}/ban`,
    "POST"
  );

  const checkedRes = await checkErrorOnFetch(res, {
    200: "Usuario expulsado exitosamente",
    403: "No tienes autorización para expulsar usuarios",
    404: "Usuario no encontrado",
    500: "Error al expulsar usuario",
  });

  return checkedRes;
}

export async function unBanInstitutionUser(
  request: Request,
  userId: string
): Promise<Response> {
  const res = await protectedFetch(
    request,
    `api/institution/users/${userId}/unban`,
    "POST"
  );

  const checkedRes = await checkErrorOnFetch(res, {
    200: "Usuario desbloqueado exitosamente",
    403: "No tienes autorización para desbloquear usuarios",
    404: "Usuario no encontrado",
    500: "Error al desbloquear usuario",
  });

  return checkedRes;
}

export async function enrollOnCourse(
  request: Request,
  body: string
): Promise<Response> {
  const res = await protectedFetch(request, "api/users/enroll", "POST", body);

  const checkedRes = await checkErrorOnFetch(res, {
    200: "Te has matriculado exitosamente en el curso",
    400: "Datos de matriculación inválidos",
    401: "Clave de matriculación incorrecta",
    403: "No tienes autorización para matricularte en este curso",
    404: "Curso no encontrado",
    409: "Ya estás matriculado en este curso",
    500: "Error al matricularte en el curso",
  });

  return checkedRes;
}

export async function updateProfile(
  request: Request,
  body: string
): Promise<Response> {
  const res = await protectedFetch(request, "api/users/update_profile", "POST", body);

  const checkedRes = await checkErrorOnFetch(res, {
    202: "Datos del perfil modificados con éxito",
    403: "No puedes modificar los datos de usuario",
    500: "Error al modificar los datos del usuario",
  });

  return checkedRes;
}

export async function updateProfilePic(
  request: Request,
  formData: FormData
): Promise<Response> {
  const cookie = request.headers.get("cookie");

  const res = await fetch(getApiUrl() + "api/users/update_profile_picture", {
    method: "POST",
    body: formData,
    headers: {
      cookie: cookie || "",
    },
  });

  const checkedRes = await checkErrorOnFetch(res, {
    200: "Foto de perfil actualizada exitosamente",
    400: "Archivo no válido",
    403: "No tienes autorización para actualizar la foto de perfil",
    413: "El archivo es demasiado grande",
    500: "Error al actualizar la foto de perfil",
  });

  return checkedRes;
}
