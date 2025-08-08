
import { LoaderFunctionArgs, redirect } from "@remix-run/node";
import { getUserFromSession } from "./auth.server";

export async function fetchUserData() {
	const api_url = get_api_url();
	const res = await fetch(api_url + 'api/user/me');
	console.log(res);
	return (await res.json()).userData;
}

export async function getSession(request: Request) {
	const cookie = request.headers.get('cookie');
	const res = await fetch(get_api_url() + 'api/auth/session', {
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
export async function dummy_authenticate(email: string, password: string) {
	const res = await fetch(get_api_url() + 'api/auth/login', {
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

function get_api_url() {
	if (!process.env.API_URL) throw new Error("Missing API_URL in env vars");
	else return process.env.API_URL
}

export async function protectedFetch(request: Request, end_point: string, method: string, body?: string) {
	const cookie = request.headers.get('cookie');
	const res = await fetch(get_api_url() + end_point, {
		method: method,
		headers: {
			cookie: cookie || '',  // forward cookies
		},
		body: body ?? ''
	});
	return res
}

export async function ifLoggedIn(request: Request, fn: () => Promise<Response> | void): Promise<{ response: Response | void, user_id: () => Promise<any> } | null> {
	const user_id = await getSession(request);
	const response = await fn();
	if (user_id) { return { response, user_id } }
	else { return null }
}

