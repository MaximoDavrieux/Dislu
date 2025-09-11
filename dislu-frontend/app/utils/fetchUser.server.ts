import { getApiUrl, protectedFetch } from "./commons.server";
export async function fetchUserData(request: Request) {
	const res = await protectedFetch(request, 'api/users/data', 'GET');

	console.log(res);
	return res;
}


