import { ActionFunctionArgs } from "@remix-run/node";
import { google_authentication } from "~/utils/auth.server";

export async function action({ request }: ActionFunctionArgs) {
	const body = await request.json();
	const token = body.token;
	const res = await google_authentication(request, JSON.stringify({ token }));
	if (!res.ok) return res
	const setCookie = res.headers.get("set-cookie");
	console.log(setCookie);
	return new Response(
		JSON.stringify({ message: "Logged in successful" }),
		{
			status: 302,
			headers: {
				location: '/home',
				"Content-Type": "application/json",
				//NOTE: Aca hay que cambiar para enviar los parametros como lo esperan en el back
				...(setCookie ? { "Set-Cookie": setCookie } : {})
			},
		}
	);
}
