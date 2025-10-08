import { checkErrorOnFetch, protectedFetch } from "./commons.server";
export async function fetchInstitutions(request: Request) {
	const res = await protectedFetch(request, 'api/institution/data', 'GET');

	console.log(res);
	return res;
}


export async function checkInstitutionAdmin(request: Request) {
	console.log("Checking");
	const res = await protectedFetch(request, 'api/institution/admin', 'GET');
	const checkedRes = await checkErrorOnFetch(res,
		{
			403: "No tienes autorizacion para administrar la institucion"
		}
	)
	return checkedRes;
}

export async function fetchInstitutionData(request: Request) {
	const res = await protectedFetch(request,
		'api/institution/info', 'GET');
	const checkedRes = await checkErrorOnFetch(res,
		{
		}
	)
	return checkedRes;
}

export async function fetchInstitutionUsers(request: Request) {
	const res = await protectedFetch(request,
		'api/institution/users', 'GET');

	return res;
}

export async function fetchInstitutionCourses(request: Request) {
	const res = await protectedFetch(request,
		'api/institution/courses', 'GET');
	const checkedRes = await checkErrorOnFetch(res,
		{

			403: "No tienes autorizacion para administrar la institucion"
		}
	)
	return checkedRes;
}

