import { checkErrorOnFetch, getApiUrl, protectedFetch } from "./commons.server";

// course.server.ts
export async function createCourse(request: Request, body: FormData) {
    console.log("Creating course " + body);
    console.log("BODY ENVIADO A API:", body);
    const res = await protectedFetch(request, "api/courses/create", "POST", body);

    const checkedRes = await checkErrorOnFetch(res, {
        401: "No estas autorizado para crear un curso",
        500: "Ocurrio un error al crear el curso",
        201: "Curso creado con exito",
    });

    const data = await checkedRes.json(); // 👈 consumimos el body
    console.log("Parsed data from createCourse:", data);
    return data;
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
