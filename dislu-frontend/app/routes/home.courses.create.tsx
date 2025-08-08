import { ActionFunctionArgs } from "@remix-run/node";
import { Form, useActionData } from "@remix-run/react";
import { useEffect } from "react";
import { createCourse } from "~/utils/course.server";

export async function loader() {
  //TODO: fetch de los datos que se necesitan (Como la instituciones)

  return {}
}

export default function Create() {
  const data = useActionData<typeof action>();

  useEffect(() => {
    if (data?.message) {
      alert(data.message);
    }
  }, [data]);
  return (
    <div>
      <h2> Crear curso</h2>
      <Form method="post" >
        <div>
          <label>
            Nombre:
            <input
              name="Nombre"
              type="text"
              className="border p-1"
              required
            />
          </label>
        </div>

        <div>
          <label>
            Clave:
            <input
              name="Clave"
              type="text"
              className="border p-1"
              required
            />
          </label>
        </div>

        <div>
          <label>
            Self enrollment?:
            <input
              name="SelfEnrollment"
              type="checkbox"
              value="yes"
            />
          </label>
        </div>

        <button type="submit" className="bg-blue-500 text-white px-3 py-1 rounded">
          Crear
        </button>
      </Form>
    </div>
  )
}


export async function action({ request }: ActionFunctionArgs) {
  const courseData = Object.fromEntries(await request.formData());
  const response = await createCourse(request, JSON.stringify(courseData));
  if (!response.ok) return new Response("You are not autorized to create a course", { status: 401 });

  return JSON.stringify({ message: "Curso creado con éxito" });




}
