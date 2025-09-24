import { useLoaderData, useMatches, useRouteLoaderData } from "@remix-run/react";
import { Form, Link, Outlet } from "@remix-run/react";
import { loader as parenparentLoaderr } from "./home.courses.$courseId";
import { CourseData } from "./home.courses.$courseId";
import { RoadmapData } from "./home.courses.$courseId";
import { CardData } from "~/components/section-cards";
import { SectionCards } from "~/components/section-cards";
import { convertDataToCard } from "~/utils/commons.server";
import { LoaderFunctionArgs } from "@remix-run/node";

export default function courseIndex() {

    const data = useRouteLoaderData<{ courseData: CourseData }>("routes/home.courses.$courseId");
    const courseUrl: URL = useLoaderData();
    if (!data) return null; // in case route didn't load yet
    const { courseData } = data;
    const dummy_roadmap: RoadmapData[] = [{
        id: "1",
        name: "dummy",
        description: "Dummy",

    }];
    const cardsData = convertRoadmapToCard(courseData.roadmaps, courseUrl.pathname);
    //NOTE: Aca van los roadmaps
    return (
        <div className="@container/main ">
            <div className="flex justify-end">
                <Link to=".." className="text-blue-600 hover:underline">
                    Volver
                </Link>
            </div>
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                <SectionCards cards={cardsData} />
            </div>

            <Link to='./roadmap/create' className="bg-green-800 text-white" > Crear nuevo roadmap + </Link>

        </div>

    )
}
export async function loader({ request }: LoaderFunctionArgs) {
    const url = new URL(request.url);
    return url;
}

//TODO: Esto es feo y repetido por varios lugares.
//Habria que ver si se puede generalizar lindo
function convertRoadmapToCard(sections: RoadmapData[], url: string) {
    const cards: CardData[] = sections.map((item) => ({
        title: item.name,
        description: item.description,
        value: "",
        footerTitle: item.id,
        footerSubtitle: "",
        action: <Link to={`${url}/roadmap/${item.id}`}>Ver</Link>

    }))
    return cards;
}
