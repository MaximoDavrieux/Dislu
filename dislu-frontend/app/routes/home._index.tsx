import { SidebarInset } from "~/components/ui/sidebar"
import { Link } from "@remix-run/react"
import { SectionCards } from "~/components/section-cards"
import { ChartAreaInteractive } from "~/components/chart-area-interactive"
import { DataTable } from "~/components/data-table"
import data from "app/dashboard/data.json";
import { LoaderFunctionArgs } from "@remix-run/node";
import type { CardData, SectionCardsProps } from "app/components/section-cards"
import { useLoaderData } from "@remix-run/react";
import { Course } from "~/utils/types.server"
import { fetchUserCourses } from "~/utils/course.server"
//TODO: Aca ponemos los ultimos cursos a los que se accedio
//En futuras versiones ponemos algunas metricas 
export default function Index() {
  const { cardsData } = useLoaderData<{ cardsData: CardData[] }>();
  return (
    <div className="@container/main flex flex-1 flex-col gap-2">
      <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
        <SectionCards cards={cardsData} />
      </div>
    </div>
  )
}

export async function loader({ request }: LoaderFunctionArgs) {
  //NOTE: Aca hay que llamar a una funcion que traiga los cursos a los que esta inscripto
  const courses: Course[] = await (await fetchUserCourses(request)).json();
  console.log(courses);
  const cardsData = convertCourseToCard(courses);
  return { cardsData };
}


function convertCourseToCard(courses: Course[]) {
  //TODO: Agregar la descripcion del curso. 
  //Hace falta la institucion?
  const cards: CardData[] = courses.map((item) => ({
    title: item.name,
    description: item.description,
    value: "",
    footerTitle: item.institution_name,
    footerSubtitle: "",
    action: <a href={`/home/courses/${item.id}`}>Detalles</a>
  }))

  return cards;
}
