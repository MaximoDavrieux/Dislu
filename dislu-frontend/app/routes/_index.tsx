import type { MetaFunction } from "@remix-run/node";
import { Link, Outlet } from "@remix-run/react"
import Header from "../components/Header";
export const meta: MetaFunction = () => {
  return [
    { title: "Dislu" },
    { name: "description", content: "Dislu!" },
  ];
};

export default function Index() {
  return (
    <div>
      <Header />
      <ul>
        <li>
          <Link to={`/home/`}>Ingresar</Link>
        </li>
      </ul>
    </div>
  );
}
