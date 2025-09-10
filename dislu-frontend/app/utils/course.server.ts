import { getApiUrl, protectedFetch } from "./commons.server";

export async function createCourse(request: Request, body: string): Promise<Response> {
	console.log("Creating course " + body);
	const res = await protectedFetch(request, 'api/courses/create', "POST", body);
	return res;
}

export async function fetchUserCourses(request: Request): Promise<Response> {
	const res = await protectedFetch(request, 'api/users/courses', 'GET');
	console.log(res);
	return res;
}

