import { protectedFetch, checkErrorOnFetch } from "./commons.server";
export async function fetchExamQuestions(request: Request, exam_id: string) {
	console.log("Fetching exam questions");
	const res = await protectedFetch(request, 'api/exams/questions/' + exam_id, 'GET');
	console.log(res);
	return res;
}


export async function submitExam(request: Request, body: string) {
	console.log("Submiting exam");
	const res = await protectedFetch(request, 'api/subjects/generate_evaluation', "POST", body);
	const checkedRes = await checkErrorOnFetch(res,
		{
			401: "No estás autorizado a responder este examen",
			500: "Ocurrió un error al evaluar este examen",
			201: "Examen corregido con éxito",
			200: "Examen corregido con éxito"
		})
	return checkedRes;

}
