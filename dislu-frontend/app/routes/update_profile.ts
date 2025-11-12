import { ActionFunctionArgs } from "@remix-run/node";
import { updateProfile } from "~/utils/user.server";

export async function action({ request }: ActionFunctionArgs) {
	const body = await request.json();
	const user_data = { name: body.name, surname: body.surname }
	const res = await updateProfile(request, JSON.stringify(user_data));
	return res



}
