import { protectedFetch } from "./fetchUser.server";


export async function createCourse(request: Request, body: string) {
	console.log("Creating course");
	const res = protectedFetch(request, "api/courses/create", "POST", body);
	return res
}
