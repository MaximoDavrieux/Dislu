import { fetchUserData } from "~/utils/fetchUser.server";
import { getSession } from "~/utils/commons.server";
import Header from "~/components/Header";
import { LoaderFunctionArgs, redirect } from "@remix-run/node";
import { Outlet, useLoaderData } from "@remix-run/react";
export async function loader({ request }: LoaderFunctionArgs) {
  //TODO: Aca habria que traerse la data del usuario, de momento solo el id para verificar si esta o no logeado
  const res = await getSession(request);

  if (!res.ok) throw redirect('/login_dummy');
  const userId = await res.json();
  //const userData = await fetchUserData();
  console.log('fetching..');
  return { userId };
}

export default function Home() {
  console.log('Rendering');

  const { userId } = useLoaderData<{ userId: { userId: string } | null }>();
  return (
    <div>
      <Header userId={userId ? userId.userId : null} />
      <Outlet />
    </div>
  )
}
