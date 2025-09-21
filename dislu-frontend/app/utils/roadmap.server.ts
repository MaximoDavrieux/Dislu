import { checkErrorOnFetch, getApiUrl, protectedFetch } from "./commons.server";


export async function createRoadmap(request: Request, body: string) {
	console.log("Creating roadmap " + body);
	const res = await protectedFetch(request, 'api/roadmap/upload_study_material', "POST", body);
	const checkedRes = await checkErrorOnFetch(res,
		{
			401: "No estas autorizado a crear este roadmap",
			500: "Ocurrio un error al crear el roadmap",
			201: "Roadmap creado con exito"
		})
	return checkedRes;
}

export async function uploadMaterial(forwardData: FormData) {
	console.log("Uploading material");
	const response = await fetch(getApiUrl() + "api/roadmap/upload_study_material", {
		method: "POST",
		body: forwardData,
	});


}
