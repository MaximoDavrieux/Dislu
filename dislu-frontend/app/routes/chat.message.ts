import { ActionFunctionArgs } from "@remix-run/node";
import { sendMessage } from "~/utils/chat.server";
type Message = {
	conversation_id: string,
	message: string
}


export async function action({ request }: ActionFunctionArgs) {
	const body = await request.json();
	const message: Message = {
		conversation_id: body.conversation_id,
		message: body.message
	}
	const res = await sendMessage(request, JSON.stringify(message));

	return await res.json();
}
