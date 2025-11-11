import { protectedFetch, checkErrorOnFetch } from "./commons.server";

export async function fetchUserData(request: Request): Promise<Response> {
    const res = await protectedFetch(request, "api/users/data", "GET");
    return res;
}

export async function banInstitutionUser(request: Request, userId: string): Promise<Response> {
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

export async function enrollOnCourse(request: Request, body: string): Promise<Response> {
    const res = await protectedFetch(
        request,
        "api/users/enroll",
        "POST",
        body
    );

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
