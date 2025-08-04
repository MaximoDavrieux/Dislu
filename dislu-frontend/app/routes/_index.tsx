import type { MetaFunction } from "@remix-run/node";
import { Link, Outlet, useLoaderData } from "@remix-run/react"
import Header from "../components/Header";
import { getSession } from "~/utils/fetchUser.server";
import { LoaderFunctionArgs } from "@remix-run/node";
export const meta: MetaFunction = () => {
  return [
    { title: "Dislu" },
    { name: "description", content: "Dislu!" },
  ];
};


export async function loader({ request }: LoaderFunctionArgs) {
  //TODO: Aca habria que traerse la data del usuario, de momento solo el id para verificar si esta o no logeado
  const userData = await getSession(request);
  console.log(userData);
  return { userData };
}
export default function Index() {

  const { userData } = useLoaderData<{ userData: { userId: string } | null }>(); return (
    <div>
      <Header userData={userData ? userData.userId : null} />
      <ul>
        <li>
          <Link to={`/home/`}>Ingresar</Link>
        </li>
      </ul>
    </div>
  );
}
