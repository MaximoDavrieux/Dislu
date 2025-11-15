import { checkErrorOnFetch, getApiUrl, protectedFetch } from "./commons.server";


export async function createRoadmap(request: Request, body: string) {
	console.log("Creating roadmap " + body);
	const res = await protectedFetch(request, 'api/roadmaps/create', "POST", body);
	const checkedRes = await checkErrorOnFetch(res,
		{
			401: "No estas autorizado a crear este roadmap",
			500: "Ocurrio un error al crear el roadmap",
			201: "Roadmap creado con exito"
		})
	return checkedRes;
}



export async function uploadMaterial(request: Request, forwardData: FormData) {
    const cookie = request.headers.get('cookie');

    // No intentar loguear FormData directamente
    console.log("Uploading material...");

    const res = await fetch(getApiUrl() + "api/roadmaps/upload_study_material", {
        method: "POST",
        body: forwardData,              // <-- ENVIAR FORM DATA TAL CUAL
        headers: {
            cookie: cookie || "",       // <-- ÚNICO HEADER PERMITIDO
        },
        // NO agregar Content-Type
    });

    const checkedRes = await checkErrorOnFetch(res, {
        400: "No se recibio el archivo",
        403: "No estas autorizado a subir el material para este roadmap",
        500: "Ocurrio un error al subir el archivo",
        200: "Se subio el material con exito",
    });

    return checkedRes;
}

export async function fetchUserRoadmapData(request: Request, roadmap_id?: string) {
	console.log("Fetching roadmaps");
	const res = await protectedFetch(request, 'api/users/roadmap_data/' + roadmap_id, 'GET');
	return res;
}

export async function fetchRoadmapData(request: Request, roadmap_id?: string) {
	console.log("Fetching roadmap data");
	const res = await protectedFetch(request, 'api/roadmaps/' + roadmap_id + '/data', 'GET');
	return res;
}




export async function fetchRoadmapMaterials(request: Request, roadmap_id: string) {
	const res = await protectedFetch(request,
		'api/roadmaps/' + roadmap_id + '/materials', 'GET');
	return res;

}

export async function generateRoadmap(request: Request, body: string) {
	console.log("Generating roadmap");
	const res = await protectedFetch(request, 'api/roadmaps/generate', "POST", body);
	const checkedRes = await checkErrorOnFetch(res,
		{
			403: "No estas autorizado a generar este roadmap",
			500: "Ocurrio un error al generar el roadmap",
			200: "Roadmap generado con exito",
			201: "Roadmap generado con exito"
		})
	console.log(checkedRes);
	return checkedRes

}

export async function disableRoadmap(request: Request, roadmap_id: string) {
    console.log("Disabling roadmap", roadmap_id);

    // Enviar la solicitud al endpoint de tu API que deshabilita el roadmap
    const res = await protectedFetch(
        request,
        `api/roadmaps/${roadmap_id}/disable`, // <-- este endpoint debe existir en tu API
        "POST",
        JSON.stringify({ enabled: false })    // payload opcional si tu API lo necesita
    );

    const checkedRes = await checkErrorOnFetch(res, {
        403: "No estás autorizado a eliminar este roadmap",
        404: "Roadmap no encontrado",
        500: "Ocurrió un error al eliminar el roadmap",
        200: "Roadmap eliminado correctamente",
    });

    return checkedRes;
}



