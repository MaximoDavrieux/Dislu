export function getApiUrl() {
	if (!process.env.API_URL) throw new Error("Missing API_URL in env vars");
	else return process.env.API_URL
}

export async function protectedFetch(request: Request, end_point: string, method: string, body?: string) {
	const cookie = request.headers.get('cookie');
	const res = await fetch(getApiUrl() + end_point, {
		method: method,
		headers: {
			cookie: cookie || '',  // forward cookies
		},
		body: body ?? null
	});
	return res
}

export async function ifLoggedIn(request: Request, fn: () => Promise<Response> | void): Promise<{ response: Response | void, user_id: () => Promise<any> } | null> {
	const user_id = await getSession(request);
	const response = await fn();
	if (user_id) { return { response, user_id } }
	else { return null }
}

export async function getSession(request: Request) {

	const res = await protectedFetch(request, 'api/auth/session', 'GET');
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
