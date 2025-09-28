import { protectedFetch, checkErrorOnFetch } from "./commons.server";
export async function generateExam(request: Request, body: string) {
	console.log("Generating exam");
	const res = await protectedFetch(request, 'api/subjects/generate_exam', "POST", body);
	const checkedRes = await checkErrorOnFetch(res,
		{
			403: "No estas autorizado a generar este examen",
			500: "Ocurrio un error al generar el examen",
			200: "Examen generado con exito",
			201: "Examen generado con exito"
		})
	console.log(checkedRes);
	return checkedRes
}
