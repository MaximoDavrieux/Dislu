import { LoaderFunctionArgs } from "@remix-run/node";
import { loader as parentLoader } from "~/routes/home"
//TODO: Hay que implementar las funciones para que busque los cursos
//Investigar como se hace un buscador
export default function Buscar_Cursos() {

  return (
    <div>
      Buscador de cursos
    </div>
  )
}

export async function loader(args: LoaderFunctionArgs) {
  //TODO: Traer la info de los cursos de la institucion del alumno 
  const { userId } = await parentLoader(args);




}
