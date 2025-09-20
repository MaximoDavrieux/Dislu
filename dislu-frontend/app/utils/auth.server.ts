import { getApiUrl, protectedFetch } from "./commons.server";
export async function dummy_authenticate(email: string, password: string) {
	const res = await fetch(getApiUrl() + 'api/users/login', {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ email, password }),
		credentials: "include"
	});
	return res;
}

//export async function logout(request: Request) {
//	console.log('Loggin out');
//	return await protectedFetch(request, 'api/auth/logout', 'POST');
//}
