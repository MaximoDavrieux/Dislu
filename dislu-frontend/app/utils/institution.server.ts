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

export async function fetchInstitutionData(request: Request, institution_id: string) {
	const res = await protectedFetch(request,
		'api/institution/' + institution_id, 'GET');
	const checkedRes = await checkErrorOnFetch(res,
		{
		}
	)
	return checkedRes;
}

export async function fetchInstitutionUsers(request: Request, institution_id: string) {
	const res = await protectedFetch(request,
		'api/institution/' + institution_id + '/users', 'GET');
	const checkedRes = await checkErrorOnFetch(res,
		{
		}
	)
	return checkedRes;
}

export async function fetchInstitutionCourses(request: Request, institution_id: string) {
	const res = await protectedFetch(request,
		'api/institution/' + institution_id + '/courses', 'GET');
	const checkedRes = await checkErrorOnFetch(res,
		{
		}
	)
	return checkedRes;
}

