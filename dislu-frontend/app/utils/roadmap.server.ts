import { checkErrorOnFetch, getApiUrl, protectedFetch } from "./commons.server";


export async function createRoadmap(request: Request, body: string) {
	const res = await protectedFetch(request, 'api/roadmaps/create', "POST", body);
	const checkedRes = await checkErrorOnFetch(res,
		{
			401: "No estás autorizado a crear este roadmap",
			500: "Ocurrió un error al crear el roadmap",
			201: "Roadmap creado con éxito"
		})
	return checkedRes;
}



export async function uploadMaterial(request: Request, forwardData: FormData) {
    const cookie = request.headers.get('cookie');

    const res = await fetch(getApiUrl() + "api/roadmaps/upload_study_material", {
        method: "POST",
        body: forwardData,              // <-- ENVIAR FORM DATA TAL CUAL
        headers: {
            cookie: cookie || "",       // <-- ÚNICO HEADER PERMITIDO
        },
        // NO agregar Content-Type
    });

    const checkedRes = await checkErrorOnFetch(res, {
        400: "No se recibió el archivo",
        403: "No estás autorizado a subir el material para este roadmap",
        500: "Ocurrió un error al subir el archivo",
        200: "Se subió el material con éxito",
    });

    return checkedRes;
}

export async function fetchUserRoadmapData(request: Request, roadmap_id?: string) {
	const res = await protectedFetch(request, 'api/users/roadmap_data/' + roadmap_id, 'GET');
	return res;
}

export async function fetchRoadmapData(request: Request, roadmap_id?: string) {
	const res = await protectedFetch(request, 'api/roadmaps/' + roadmap_id + '/data', 'GET');
	return res;
}




export async function fetchRoadmapMaterials(request: Request, roadmap_id: string) {
	const res = await protectedFetch(request,
		'api/roadmaps/' + roadmap_id + '/materials', 'GET');
	return res;

}

export async function generateRoadmap(request: Request, body: string) {
	const res = await protectedFetch(request, 'api/roadmaps/generate', "POST", body);
	const checkedRes = await checkErrorOnFetch(res,
		{
			403: "No estás autorizado a generar este roadmap",
			500: "Ocurrió un error al generar el roadmap",
			200: "Roadmap generado con éxito",
			201: "Roadmap generado con éxito"
		})
	return checkedRes

}

export async function disableRoadmap(request: Request, roadmap_id: string) {
    const res = await protectedFetch(
        request,
        `api/roadmaps/disable`,
        "POST",
        JSON.stringify({ roadmap_id })
    );

    const checkedRes = await checkErrorOnFetch(res, {
        403: "No estás autorizado a eliminar este roadmap",
        404: "Roadmap no encontrado",
        500: "Ocurrió un error al eliminar el roadmap",
        200: "Roadmap eliminado correctamente",
    });

    return checkedRes;
}



