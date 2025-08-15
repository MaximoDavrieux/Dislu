import { Form, Link } from "@remix-run/react";
import { useLocation } from "@remix-run/react";




export default function Header({ userId }: { userId: string | null }) {
  //TODO: Esto en realidad usa la data del usuario
  //De momento podemos hacer que aparezcan o desaparezcan las opciones segun el rol
  const isOnHome = useLocation().pathname.startsWith("/home");
  return (

    <header className="border-b border-white  bg-secondary drop-shadow-xl  dark:drop-shadow-white">
      <h1 className="text-5xl font-bold ml-5 text-white "> Dislu </h1>
      {userId ?
        <div>
          <p> #{userId} </p>
          <Form method="post" action="/logout">
            <button type="submit"> Logout </button>
          </Form>
          {isOnHome &&
            <div>
              <nav>
                <a href="/home">Home</a>
                <a href="/home/courses/search">Buscar Cursos</a>
                <a href="/home/courses/create">Crear curso</a>
                <a href="/home/profile">Profile</a>
                <a href="/home/courses/1">Curso de test</a>
              </nav>

            </div>
          }
        </div> :
        <Link to={'/login_dummy/'} className="text-lg"> Login </Link>
      }
    </header>
  );
}


