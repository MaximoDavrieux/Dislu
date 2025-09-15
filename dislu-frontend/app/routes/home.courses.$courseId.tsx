import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { Form, Link, Outlet } from "@remix-run/react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { fileStorage, getStorageKey } from "~/utils/pdfStore.server";
import { useLoaderData } from "@remix-run/react";
import { unstable_parseMultipartFormData, type UploadHandler } from "@remix-run/node";
import { CardData } from "~/components/section-cards";
import { SectionCards } from "~/components/section-cards";
import { fetchCourseData } from "~/utils/course.server";


export default function Course() {
  const { courseData } = useLoaderData<{ courseData: CourseData }>();
  //NOTE: Esto es mas limpio poniendo un outlet y renderizando lo que esta aca en un index
  return (

    <div className="@container/main flex flex-1 flex-col gap-2">
      <h1>{courseData.name}</h1>
      <h2>{courseData.description}</h2>

      <hr />

      <Link to='./exam'> Realizar examen </Link>
      <Outlet />


    </div>
  )
}





export async function loader({ request, params }: LoaderFunctionArgs) {
  //TODO: Traer la info del curso

  //const { userId } = await parentLoader(args);
  const courseData: CourseData = await (await fetchCourseData(request, params.courseId)).json();
  //const cardsData = convertSectionToCard(courseData.sections);
  return { courseData };

}

export type CourseData = {
  id: string,
  name: string,
  description: string,
  institution_name: string,
  sections: Section[]
}

export type Section = {
  id: string
  title: string,
  description: string,
  file_name: string
}

