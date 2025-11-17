import { checkErrorOnFetch, getApiUrl, protectedFetch } from "./commons.server";

// course.server.ts
export async function createCourse_deprecated(request: Request, body: string) {
	console.log("Creating course " + body);
	console.log("BODY ENVIADO A API:", body);
	const res = await protectedFetch(request, "api/courses/create", "POST", body);

	const checkedRes = await checkErrorOnFetch(res, {
		401: "No estas autorizado para crear un curso",
		500: "Ocurrio un error al crear el curso",
		201: "Curso creado con exito",
	});

	return checkedRes;
}


export async function createCourse(request: Request, forwardData: FormData) {
	const cookie = request.headers.get('cookie');
	//TODO: Actualizar para que use el protected fetch
	const res = await fetch(getApiUrl() + "api/courses/create", {
		method: "POST",
		body: forwardData,
		headers: {
			"cookie": cookie || '',
		}
	});
	const checkedRes = await checkErrorOnFetch(res,
		{

			403: "No estas a crear un curso",
			500: "Ocurrio  al subir al crear el curso",
			200: "Curso creado"
		})
	return checkedRes

}

export async function fetchCourseData(request: Request, course_id?: string): Promise<Response> {

	console.log("Buscando datos del curso " + course_id);
	const res = await protectedFetch(request, 'api/courses/fetch/' + (course_id ?? ""), 'GET');
	if (course_id) {
		const checkedRes = await checkErrorOnFetch(res,
			{
				200: "Curso encontrado",
				403: "No estas autorizado a ver este curso",
				404: "Curso no encontrado",
				500: "Ocurrio un error al pedir los datos del curso",
			})

		console.log(checkedRes);
		return checkedRes;
	}
	return res;

}
export async function fetchUserCourses(request: Request): Promise<Response> {
	const res = await protectedFetch(request, 'api/users/courses', 'GET');
	//console.log(res);
	return res;
}

export async function fetchCourseUsers(request: Request, course_id: string): Promise<Response> {
	const res = await protectedFetch(request, 'api/courses/' + course_id + '/users/'
		, 'GET');
	console.log(res);
	return res;
}



export async function updateCourseUsers(request: Request, body: string, course_id: string): Promise<Response> {
	const res = await protectedFetch(request, 'api/courses/' + course_id + '/update_users', "POST", body);
	const checkedRes = await checkErrorOnFetch(res,
		{
			//NOTE: Esto es un 403 en realidad
			401: "No estas autorizado para actualizar este curso",
			500: "Ocurrio un error al actualizar los usuarios del curso",
			200: "Los usuarios se actualizaron con exito"
		})
	return checkedRes;

}

export async function removeUserFromCourse(request: Request, body: string) {
	const res = await protectedFetch(request, 'api/courses/remove_user', "POST", body);
	const checkedRes = await checkErrorOnFetch(res,
		{
			401: "No estas autorizado para expulsar usuarios",
			500: "Ocurrio un error al expulsar el usuario del curso",
			200: "Se expulso el usuario"
		})
	return checkedRes;

}

export async function addUserToCourse(request: Request, body: string) {
	const res = await protectedFetch(request, 'api/courses/add_user', "POST", body);
	const checkedRes = await checkErrorOnFetch(res,
		{
			401: "No estas autorizado para agregar usuarios",
			500: "Ocurrio un error al agreagar un usuario del curso",
			200: "Se agrego el usuario"
		})
	return checkedRes;

}
