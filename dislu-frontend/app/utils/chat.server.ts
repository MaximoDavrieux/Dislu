import { checkErrorOnFetch, protectedFetch } from "./commons.server";

export async function fetchRoadmapConversations(request: Request, roadmap_id: string) {

	console.log("Buscando conversacion del roadmap " + roadmap_id);

	const res = await protectedFetch(
		request, 'api/conversations/chat/roadmap/' + roadmap_id, 'GET'
	);

	return res;
}

export async function createConversation(request: Request, body: string) {

	console.log("Create conversation");

	const res = await protectedFetch(request, 'api/conversations/create', 'POST', body);
	const checkedRes = await checkErrorOnFetch(res,
		{
			403: "No estas autorizado a crear una conversacion en este roadmap",
			500: "Ocurrio un error al crear la conversacion",
			202: "Conversacion creada con exito"
		})
	return checkedRes;

}

export async function fetchMessages(request: Request, conversation_id: string) {

	const res = await protectedFetch(
		request, 'api/conversations/chat/' + conversation_id + '/messages/', 'GET'
	);

	return res;
}

export async function sendMessage(request: Request, body: string) {
	const res = await protectedFetch(request, 'api/conversations/chat', 'POST', body);
	const checkedRes = await checkErrorOnFetch(res,
		{
			403: "No estas autorizado a conversar en este roadmap",
			500: "Ocurrio un error al enviar el mensaje",
			200: "Mensaje enviado con exito"
		})
	return checkedRes;

}
