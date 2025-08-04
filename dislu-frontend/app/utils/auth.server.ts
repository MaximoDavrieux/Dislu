import { sessionStorage } from "./session.server";
import { fetchUserFromAPI } from "./fetchUser.server";
//TODO: Todo esto hay que moverlo al back. Se hizo aca para hacerlo rapido
//
export async function getUserFromSession(request: Request) {
	const cookie = request.headers.get("Cookie");
	const session = await sessionStorage.getSession(cookie);
	const userId = session.get("user_id");

	if (!userId) return null;

	return await fetchUserFromAPI(userId);
}

export async function login(request: Request, user_id: string) {
	//const session = await sessionStorage.getSession(request.headers.get("Cookie"));
	//session.set("user_id", user_id);

	return new Response(null, {
		status: 302,
		headers: {
			//"Set-Cookie": await sessionStorage.commitSession(session),
			Location: "/home",
		},
	});
}

export async function logout(request: Request) {
	//const session = await sessionStorage.getSession(request.headers.get("Cookie"));

	return new Response(null, {
		status: 302,
		headers: {
			//"Set-Cookie": await sessionStorage.destroySession(session),
			Location: "/",
		},
	});
}


