import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { Form } from "@remix-run/react";
import { fileStorage, getStorageKey } from "~/utils/pdfStore.server";
import { useLoaderData } from "@remix-run/react";
import { unstable_parseMultipartFormData, type UploadHandler } from "@remix-run/node";


export default function Course() {
  const course = useLoaderData<typeof loader>();
  return (
    <div>
      <Form method="post" encType="multipart/form-data">
        <input type="file" name='material' />
        <button>Submit</button>
      </Form>
    </div>
  )
}

export async function action({ request, params }: ActionFunctionArgs) {
  console.log(request.headers.get("content-type"));
  const uploadHandler: UploadHandler = async ({ name, filename, data, contentType }) => {

    console.log("Entra", name, filename);
    if (name === 'material') {

      let chunks: Uint8Array[] = [];
      for await (const chunk of data) {
        chunks.push(chunk);
      }
      const fileBuffer = Buffer.concat(chunks);
      const file = new File([fileBuffer], filename ?? 'default', { type: contentType });
      //NOTE: Esto se cambia con el file upload al backend o al cloud
      let storageKey = getStorageKey('1');
      await fileStorage.set(storageKey, file);
      return fileStorage.get(storageKey);
    }
  }
  const formData = await unstable_parseMultipartFormData(request, uploadHandler);
  console.log('Entries' + [...formData.entries()]); // Check what came through
  return null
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
