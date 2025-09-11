import { protectedFetch } from "./commons.server";
export async function fetchInstitutions(request: Request) {
	const res = await protectedFetch(request, 'api/institution/data', 'GET');

	console.log(res);
	return res;
}


