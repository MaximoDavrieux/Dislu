import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { Form, useActionData, useLoaderData } from "@remix-run/react";
import { useEffect } from "react";
import { createCourse } from "~/utils/course.server";
import { fetchInstitutions } from "~/utils/institution.server";
import { InstitutionData } from "~/utils/types.server";

export async function loader({ request }: LoaderFunctionArgs) {
  const institutionsData: InstitutionData[] = await (await fetchInstitutions(request)).json();
  console.log(institutionsData);
  return { institutionsData }
}

export async function action({ request }: ActionFunctionArgs) {
  const courseData = Object.fromEntries(await request.formData());

  console.log(JSON.stringify(courseData));
  const response = await createCourse(request, JSON.stringify(courseData));
  if (!response.ok) return new Response("You are not autorized to create a course", { status: 401 });

  return JSON.stringify({ message: "Curso creado con éxito" });

}

export default function Create() {
  const { institutionsData } = useLoaderData<{ institutionsData: InstitutionData[] }>();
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
              name="name"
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
              name="matriculation_key"
              type="text"
              className="border p-1"
              required
            />
          </label>
        </div>
        <div>
          <label>
            Institucion:
            <select id="institution" name="institution_id"
              className="border p-1"
              required>
              {institutionsData.map((institution) => (
                <option key={institution.id} value={institution.id}>
                  {institution.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <input type="hidden" name="is_self_enrollment_allowed" value="false" />
        <div>
          <label>
            Self enrollment?:
            <input
              name="is_self_enrollment_allowed"
              type="checkbox"
              value="true"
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


