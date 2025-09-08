import { getApiUrl, protectedFetch } from "./commons.server";

export async function createCourse(request: Request, body: string) {
	console.log("Creating course");
	const res = protectedFetch(request, 'api/courses/create', "POST", body);
	return res
}


