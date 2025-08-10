import { getApiUrl, protectedFetch } from "./commons.server";
export async function fetchUserData(request: Request) {
	const api_url = getApiUrl();
	const res = await protectedFetch(request, 'api/users/me', 'GET');
	console.log(res);
	return res;
}


