import { sessionStorage } from "./session.server";
import { fetchUserFromAPI } from "./fetchUser.server";

export async function getUserFromSession(request: Request) {
	const cookie = request.headers.get("Cookie");
	const session = await sessionStorage.getSession(cookie);
	const userId = session.get("userId");

	if (!userId) return null;

	return await fetchUserFromAPI(userId);
}

export async function login(request: Request, userId: string) {
	const session = await sessionStorage.getSession(request.headers.get("Cookie"));
	session.set("userId", userId);

	return new Response(null, {
		status: 302,
		headers: {
			"Set-Cookie": await sessionStorage.commitSession(session),
			Location: "/home",
		},
	});
}

export async function logout(request: Request) {
	const session = await sessionStorage.getSession(request.headers.get("Cookie"));

	return new Response(null, {
		status: 302,
		headers: {
			"Set-Cookie": await sessionStorage.destroySession(session),
			Location: "/",
		},
	});
}


