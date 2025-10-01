import { protectedFetch, checkErrorOnFetch } from "./commons.server";
export async function fetchExamQuestions(request: Request, exam_id: string) {
	console.log("Fetching exam questions");
	const res = await protectedFetch(request, 'api/exams/questions/' + exam_id, 'GET');
	console.log(res);
	return res;
}

