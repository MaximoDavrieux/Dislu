import { LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";

export default function Course() {
  const course = useLoaderData<typeof loader>();
  return (
    <div>

      holis
    </div>
  )
}

export async function loader(args: LoaderFunctionArgs) {
  //TODO: Traer la info de los cursos de la institucion del alumno 
  //const { userId } = await parentLoader(args);
  console.log(args);
  const exampleCourse =
  {
    id: "8d7d30a4-2341-4b9f-bc93-97208f47e9f2",
    name: "Introduction to Artificial Intelligence",
    institution_id: "f42e7b92-b97c-4a25-9279-71ce8ab52b34",
    is_self_enrollment_allowed: true,
    matriculation_key: "A1B2C3D4E5",
    created_at: "2025-08-11T14:23:05.000Z",
    modified_at: "2025-08-11T14:23:05.000Z"
  };
  return (exampleCourse);

}
