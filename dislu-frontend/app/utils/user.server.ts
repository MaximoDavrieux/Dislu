import { checkErrorOnFetch, getApiUrl, protectedFetch } from "./commons.server";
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
			202: "Te has unido al curso con exito"
		})
	return checkedRes;

}


