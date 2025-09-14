import { checkErrorOnFetch, getApiUrl, protectedFetch } from "./commons.server";

export async function createCourse(request: Request, body: string): Promise<Response> {
	console.log("Creating course " + body);
	const res = await protectedFetch(request, 'api/courses/create', "POST", body);
	const checkedRes = await checkErrorOnFetch(res,
		{
			//NOTE: Esto es un 403 en realidad
			401: "No estas autorizado para crear un curso",
			500: "Ocurrio un error al crear el curso",
			201: "Curso creado con exito"
		})
	return checkedRes;
}

export async function fetchUserCourses(request: Request): Promise<Response> {
	const res = await protectedFetch(request, 'api/users/courses', 'GET');
	console.log(res);
	return res;
}

