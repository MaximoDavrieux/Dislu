import { Form, Link, useLoaderData } from "@remix-run/react";
import { LoaderFunctionArgs } from "@remix-run/node";




export default function Header({ userData }: { userData: string | null }) {
  //TODO: Esto en realidad usa la data del usuario
  return (

    <header className="border-b border-white  bg-secondary drop-shadow-xl  dark:drop-shadow-white">
      <h1 className="text-5xl font-bold ml-5 text-white "> Dislu </h1>
      {userData ? <div>
        <p> #{userData} </p> <Form method="post" action="/logout">
          <button type="submit"> Logout </button> </Form>
      </div> :
        <Link to={'/login_dummy/'} className="text-lg"> Login </Link>
      }
    </header>
  );
}


