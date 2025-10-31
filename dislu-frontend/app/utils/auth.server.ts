import { checkErrorOnFetch, getApiUrl, protectedFetch } from "./commons.server";
export async function dummy_authenticate(email: string, password: string) {
	const res = await fetch(getApiUrl() + 'api/users/login', {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ email, password }),
		credentials: "include"
	});
	return res;
}

export async function dummy_register(request: Request, body: string) {

	const res = await protectedFetch(request, 'api/users/create', 'POST', body);
	const checkedRes = await checkErrorOnFetch(res,
		{
			500: "Ocurrio un error al registrarse",
			202: "Te has registrado con exito redirigiendo"
		})
	return checkedRes;
}


export async function google_authentication(request: Request, body: string) {
	const res = await protectedFetch(request, 'api/users/auth/google', 'POST', body);
	/*	const checkedRes = await checkErrorOnFetch(res,
			{
				500: "Ocurrio un error al auntenticarse con google",
				202: "Te has registrado con exito con google",
				200: "Auntenticacion con google exitosa"
			})*/
	return res;


}

//export async function logout(request: Request) {
//	console.log('Loggin out');
//	return await protectedFetch(request, 'api/auth/logout', 'POST');
//}
