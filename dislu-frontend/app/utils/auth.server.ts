import { getApiUrl, protectedFetch } from "./commons.server";
//TODO: Todo esto hay que moverlo al back. Se hizo aca para hacerlo rapido
//
export async function dummy_authenticate(email: string, password: string) {
	const res = await fetch(getApiUrl() + 'api/auth/login', {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ email, password }),
		credentials: "include"
	});
	return res;
}

export async function logout(request: Request) {
	console.log('Loggin out');
	return await protectedFetch(request, 'api/auth/logout', 'POST');
}
