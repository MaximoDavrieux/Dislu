import { Link } from "@remix-run/react";
export default function Header() {
  return (

    <header className="border-b border-white  bg-secondary drop-shadow-xl  dark:drop-shadow-white">
      <h1 className="text-5xl font-bold ml-5 text-white "> Dislu </h1>

      <Link to={'/login_dummy/'} className="text-lg"> Login </Link>
    </header>
  );
}


