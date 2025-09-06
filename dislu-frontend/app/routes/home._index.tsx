import { SidebarInset } from "~/components/ui/sidebar"
import { Link } from "@remix-run/react"
import { SectionCards } from "~/components/section-cards"
import { ChartAreaInteractive } from "~/components/chart-area-interactive"
import { DataTable } from "~/components/data-table"
import data from "app/dashboard/data.json";
import { LoaderFunctionArgs } from "@remix-run/node";
import type { CardData, SectionCardsProps } from "app/components/section-cards"
import { useLoaderData } from "@remix-run/react";
//TODO: Aca ponemos los ultimos cursos a los que se accedio
//En futuras versiones ponemos algunas metricas 
export default function Index() {
  const { cardsData } = useLoaderData<{ cardsData: CardData[] }>();
  return (
    <SidebarInset>
      <div className="flex flex-1 flex-col pt-[var(--header-height)] pl-[var(--sidebar-width)] overflow-auto">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <SectionCards cards={cardsData} />
            <div className="px-4 lg:px-6">
            </div>
          </div>
        </div>
      </div>
    </SidebarInset>
  )
}

export async function loader(args: LoaderFunctionArgs) {
  //NOTE: Aca hay que llamar a una funcion que traiga los cursos a los que esta inscripto
  const exampleCourse: Course[] =
    [
      {
        id: "8d7d30a4-2341-4b9f-bc93-97208f47e9f2",
        title: "Introduction to Artificial Intelligence",
        description: "Este es un cursito de inteligencia artificial",
        institution_name: "UTN"
      },
      {
        id: "8d7d30a4-2341-4b9f-bc93-97208f47e9f2",
        title: "Introduction to tu maimi",
        description: "Este es un cursito de tu mama",
        institution_name: "UTN"
      },
    ];
  const cardsData = convertCourseToCard(exampleCourse);

  console.log("llego");
  return { cardsData };
}

export type Course = {
  id: string,
  title: string,
  description: string,
  institution_name: string
}

function convertCourseToCard(courses: Course[]) {
  console.log("llego");
  const cards: CardData[] = courses.map((item) => ({
    title: item.title,
    description: item.description,
    value: "123412",
    footerTitle: item.institution_name,
    footerSubtitle: "",
    action: <a href={`/home/courses/${item.id}`}>Detalles</ a>
  }))

  return cards;
}
