import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { fetchMessages } from "~/utils/chat.server";

type Message = {
	conversation_actor: string,
	message: string
}


export async function loader({ request, params }: LoaderFunctionArgs) {
	const conversation_id = params.conversationId;
	if (!conversation_id) return new Response(JSON.stringify
		({ error: "Cant find conversation" }), { status: 404 });

	const res = await fetchMessages(request, conversation_id);
	const messages: Message[] = await res.json();


	console.log("Esta es el response de cuando se cargan los mensajes" + messages);
	return { messages };
}

