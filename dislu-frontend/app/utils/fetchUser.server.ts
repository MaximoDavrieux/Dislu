import { getApiUrl } from "./commons.server";
export async function fetchUserData() {
	const api_url = getApiUrl();
	const res = await fetch(api_url + 'api/user/me');
	console.log(res);
	return (await res.json()).userData;
}

export async function getSession(request: Request) {
	const cookie = request.headers.get('cookie');
	const res = await fetch(getApiUrl() + 'api/auth/session', {
		method: 'GET',
		headers: {
			cookie: cookie || '',  // forward cookies
		},
	});
	if (!res.ok) {
		if (res.status == 401) {

			console.log('No logeado');
			return null
		}
		throw new Error('Unespected response: ${res.status}');
	}

	console.log('Esta logeado');
	return (await res.json());
}
//NOTE: Esto se reemplaza por el google Oauth


export async function logout(request: Request) {
	console.log('Loggin out');
	return await protectedFetch(request, 'api/auth/logout', 'POST');
}





export async function ifLoggedIn(request: Request, fn: () => Promise<Response> | void): Promise<{ response: Response | void, user_id: () => Promise<any> } | null> {
	const user_id = await getSession(request);
	const response = await fn();
	if (user_id) { return { response, user_id } }
	else { return null }
}

