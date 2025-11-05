import { checkErrorOnFetch, getApiUrl, protectedFetch } from "./commons.server";

export type PublicUser = {
    id: string;
    name: string;
    surname: string;
    email: string;
    profile_picture: string | null;
};


export async function fetchUsers(request: Request): Promise<PublicUser[]> {
    const res = await protectedFetch(request, "api/users/list", "GET");

    await checkErrorOnFetch(res, {
        401: "No autorizado",
        404: "No se encontraron usuarios",
        500: "Error en el servidor al obtener usuarios",
    });

    const users: PublicUser[] = await res.json();

    return users;
}


export async function fetchUserData(request: Request) {
    const res = await protectedFetch(request, 'api/users/data', 'GET');

    console.log(res);
    return res;
}

export async function enrollOnCourse(request: Request, body: string) {

	const res = await protectedFetch(request, 'api/users/enroll', 'POST', body);
	const checkedRes = await checkErrorOnFetch(res,
		{
			401: "Clave incorrecta",
			403: "No estas autorizado para matricularte en este curso",
			500: "Ocurrio un error al unirse al curso",
			201: "Te has unido al curso con exito"
		})
	return checkedRes;

}

export async function updateProfilePic(request: Request, forwardData: FormData) {

	const cookie = request.headers.get('cookie');
	//const res = await protectedFetch(request, 'api/users/update_profile_pic', 'POST');
	const res = await fetch(getApiUrl() + "api/users/update_profile_picture", {
		method: "POST",
		body: forwardData,
		headers: {
			"cookie": cookie || '',
		}
	});

	const checkedRes = await checkErrorOnFetch(res,
		{
			500: "Ocurrio un error al actualizar la foto de perfil",
			200: "Foto actualizada con exito"
		})
	return checkedRes;

}


export async function updateUserProfile(request: Request, body: string) {
	const res = await protectedFetch(request, 'api/users/update_profile', 'POST', body);
	const checkedRes = await checkErrorOnFetch(res,
		{
			500: "Ocurrio un error al actualizar el perfil",
			200: "Perfil actualizado con exito"
		})
	return checkedRes;

}
