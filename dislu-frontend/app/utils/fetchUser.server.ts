export async function fetchUserFromAPI(userId: string) {
	const api_url = get_api_url();
	const res = await fetch(api_url + userId);
	console.log(res);
	return res.json
}
//NOTE: Esto se reemplaza por el google Oauth
export async function dummy_authenticate(email: string, password: string) {
	const res = await fetch(get_api_url() + 'api/auth/login', {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ email, password }),
	});
	return res
}

function get_api_url() {
	if (!process.env.API_URL) throw new Error("Missing API_URL in env vars");
	else return process.env.API_URL
}
