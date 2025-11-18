import { checkErrorOnFetch, getApiUrl, protectedFetch } from "./commons.server";

// course.server.ts
export async function createCourse_deprecated(request: Request, body: string) {
	const res = await protectedFetch(request, "api/courses/create", "POST", body);

	const checkedRes = await checkErrorOnFetch(res, {
		401: "No estás autorizado para crear un curso",
		500: "Ocurrió un error al crear el curso",
		201: "Curso creado con éxito",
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

			403: "No estás autorizado a crear un curso",
			500: "Ocurrió un error al crear el curso",
			200: "Curso creado"
		})
	return checkedRes

}

export async function fetchCourseData(request: Request, course_id?: string): Promise<Response> {

	const res = await protectedFetch(request, 'api/courses/fetch/' + (course_id ?? ""), 'GET');
	if (course_id) {
		const checkedRes = await checkErrorOnFetch(res,
			{
				200: "Curso encontrado",
				403: "No estás autorizado a ver este curso",
				404: "Curso no encontrado",
				500: "Ocurrió un error al pedir los datos del curso",
			})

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
	return res;
}



export async function updateCourseUsers(request: Request, body: string, course_id: string): Promise<Response> {
	const res = await protectedFetch(request, 'api/courses/' + course_id + '/update_users', "POST", body);
	const checkedRes = await checkErrorOnFetch(res,
		{
			//NOTE: Esto es un 403 en realidad
			401: "No estás autorizado para actualizar este curso",
			500: "Ocurrió un error al actualizar los usuarios del curso",
			200: "Los usuarios se actualizaron con éxito"
		})
	return checkedRes;

}

export async function removeUserFromCourse(request: Request, body: string) {
	const res = await protectedFetch(request, 'api/courses/remove_user', "POST", body);
	const checkedRes = await checkErrorOnFetch(res,
		{
			401: "No estás autorizado para expulsar usuarios",
			500: "Ocurrió un error al expulsar el usuario del curso",
			200: "Se expulsó el usuario"
		})
	return checkedRes;

}

export async function addUserToCourse(request: Request, body: string) {
	const res = await protectedFetch(request, 'api/courses/add_user', "POST", body);
	const checkedRes = await checkErrorOnFetch(res,
		{
			401: "No estás autorizado para agregar usuarios",
			500: "Ocurrió un error al agregar un usuario del curso",
			200: "Se agregó el usuario"
		})
	return checkedRes;

}
