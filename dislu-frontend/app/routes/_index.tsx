import type { MetaFunction } from "@remix-run/node";
import { ifLoggedIn } from "~/utils/commons.server";
import { Link, Outlet, redirect, useLoaderData } from "@remix-run/react"
import Header from "../components/Header";
import { getSession } from "~/utils/commons.server";
import { LoaderFunctionArgs } from "@remix-run/node";
export const meta: MetaFunction = () => {
    return [
        { title: "Dislu" },
        { name: "description", content: "Dislu!" },
    ];
};


export async function loader({ request }: LoaderFunctionArgs) {
    const result = await ifLoggedIn(request, async () => redirect("/home"));
    return result?.response ?? null;
}
export default function Index() {

    return (
        <div className="dark:text-text-dark dark:bg-black">
            <Header userId={null} />
            <ul>
                <li>
                    <Link to={`/home/`}>Ingresar</Link>
                </li>
            </ul>
        </div>
    );
}
