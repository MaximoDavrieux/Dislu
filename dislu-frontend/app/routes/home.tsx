import { fetchUserData } from "~/utils/fetchUser.server";
import { getSession } from "~/utils/commons.server";
import Header from "~/components/Header";
import { LoaderFunctionArgs, redirect } from "@remix-run/node";
import { Outlet, useLoaderData } from "@remix-run/react";
export async function loader({ request }: LoaderFunctionArgs) {
  //TODO: Aca habria que traerse la data del usuario, de momento solo el id para verificar si esta o no logeado
  const userData = await getSession(request);
  if (!userData) return redirect('/login_dummy');
  //const userData = await fetchUserData();
  console.log('fetching..');
  return { userData };
}

export default function Home() {
  console.log('Rendering');

  const { userData } = useLoaderData<{ userData: { userId: string } | null }>();
  return (
    <div>
      <Header userData={userData ? userData.userId : null} />
      <Outlet />
    </div>
  )
}
