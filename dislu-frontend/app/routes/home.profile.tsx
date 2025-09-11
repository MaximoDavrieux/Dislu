import { LoaderFunctionArgs } from "@remix-run/node";
import { fetchUserData } from "~/utils/fetchUser.server";
import { UserData } from "~/utils/types.server";
import { useLoaderData } from "@remix-run/react";
//TODO: Aca hay que cargar la info del perfil
export default function Profile() {

	const { userData } = useLoaderData<{ userData: UserData }>();
	//NOTE:En el avatar hay que hacer un retrieve de la imagen
	return (
		<div>
			{userData.name}
			{userData.surname}
			{userData.email}

			Perfil
		</div>
	)
}

export async function loader({ request }: LoaderFunctionArgs) {
	let userData = await fetchUserData(request);
	userData = await userData.json();
	return { userData };
}
