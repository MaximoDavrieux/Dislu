import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { createConversation, fetchRoadmapConversations } from "~/utils/chat.server";


type Conversation = {
	id: string,
	user_id: string,
	roadmap_id: string,
	title: string
}
export async function loader({ request, params }: LoaderFunctionArgs) {
	const roadmap_id = params.roadmapId;
	if (!roadmap_id) return new Response(JSON.stringify({ error: "Cant find roadmap for conversation" }), { status: 404 });

	const res = await fetchRoadmapConversations(request, roadmap_id);
	console.log("Esta es el response de cuando se cargan las conversaciones" + res);
	const conversations: Conversation[] = await res.json();

	console.log("Esta es el response de cuando se cargan las conversaciones" + conversations);
	return { conversations };
}


export async function action({ request }: ActionFunctionArgs) {
	const body = await request.json()
	const roadmap_id = body.roadmap_id;
	console.log(roadmap_id);
	const res = await createConversation(request, JSON.stringify({ roadmap_id }));
	console.log(res);

	return await res.json();

}


