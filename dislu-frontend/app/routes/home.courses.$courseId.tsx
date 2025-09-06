import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { Form, Link } from "@remix-run/react";
import { fileStorage, getStorageKey } from "~/utils/pdfStore.server";
import { useLoaderData } from "@remix-run/react";
import { unstable_parseMultipartFormData, type UploadHandler } from "@remix-run/node";
import { CardData } from "~/components/section-cards";


export default function Course() {
  const course = useLoaderData<typeof loader>();
  return (
    <div>
      <h1>{course.name}</h1>
      <h2>{course.description}</h2>
      <Form method="post" encType="multipart/form-data">
        <input type="file" name='material' />
        <button>Submit</button>
      </Form>
      <Link to='./exam'> Realizar examen </Link>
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
  //TODO: Traer la info del curso 

  //const { userId } = await parentLoader(args);
  console.log(args);
  const exampleCourse =
  {
    id: "8d7d30a4-2341-4b9f-bc93-97208f47e9f2",
    name: "Introduction to Artificial Intelligence",
    description: "Este es un cursito de inteligencia artificial",
    institution_name: "UTN"
  };
  return (exampleCourse);

}

export type Section = {
  id: string
  title: string,
  description: string,
  file_name: string
}

function convertSectionToCard(sections: Section[]) {
  const cards: CardData[] = sections.map((item) => ({
    title: item.title,
    description: item.description,
    value: "",
    footerTitle: item.file_name,
    footerSubtitle: "",
    action: <a href={`/home/courses/${item.id}`}>Detalles</a>
    ,
  }))
}
