import { LoaderFunctionArgs } from "@remix-run/node";
type Message = {
	conversation_actor: string,
	message: string
}
export async function loader({ request, params }: LoaderFunctionArgs) {
	const messages: Message[] = [{
		conversation_actor: "user",
		message: "Hola"
	},
	{
		conversation_actor: "model",
		message: "Hola, como estas?"
	},

	{
		conversation_actor: "user",
		message: "Hola"
	},
	{
		conversation_actor: "model",
		message: "Hola, como estas?"
	},
	{
		conversation_actor: "user",
		message: "Hola"
	}, {
		conversation_actor: "model",
		message: "Hola, como estas?"
	},
	{
		conversation_actor: "user",
		message: "Hola"
	},

	{
		conversation_actor: "model",
		message: "Hola, como estas?"
	},
	{
		conversation_actor: "user",
		message: "Hola"
	},
	{
		conversation_actor: "model",
		message: "Hola, como estas?"
	},
	{
		conversation_actor: "user",
		message: "Hola"
	},
	{
		conversation_actor: "model",
		message: "Hola, como estas?"
	}

	];
	return { messages };
}


