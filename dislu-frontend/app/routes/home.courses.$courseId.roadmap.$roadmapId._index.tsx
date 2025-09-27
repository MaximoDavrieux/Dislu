import { RoadmapData, SubjectData } from "./home.courses.$courseId";
import { SectionCards } from "~/components/section-cards";
import { Link, Params } from "@remix-run/react";
import { CardData } from "~/components/section-cards";
import * as Progress from "@radix-ui/react-progress";
import { LoaderFunctionArgs } from "@remix-run/node";
import { CourseData } from "./home.courses.$courseId";
import { useRouteLoaderData } from "@remix-run/react";
import { useLoaderData } from "@remix-run/react";
import { fetchUserRoadmapData } from "~/utils/roadmap.server";
export default function Roadmap() {

    const data = useRouteLoaderData<{ courseData: CourseData }>("routes/home.courses.$courseId");
    if (!data) return null;

    const { subjectData, roadmapId } = useLoaderData<{ subjectData: SubjectData[], roadmapId: string | null }>();

    const { courseData } = data;

    const roadmapData = courseData.roadmaps.find(roadmap => roadmap.id == roadmapId);

    const dummy_subject: SubjectData[] = subjectData;



    const cardsData = convertSubjetToCard(dummy_subject);

    return (
        <div className="@container/main ">
            <h1>{roadmapData?.name}</h1>
            <div className="flex justify-end">
                <Link to=".." className="text-blue-600 hover:underline">
                    Volver
                </Link>
            </div>


            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">

                <SectionCards cards={cardsData} />
            </div>

            <Link to="./chatbot"> Chatbot </Link>
        </div>
    )
}
export async function loader({ request, params }: LoaderFunctionArgs) {
    if (params.roadmapId) {
        const subjectData: SubjectData[] = await (await fetchUserRoadmapData(request, params.roadmapId)).json();
        console.log(subjectData)
        return {
            subjectData,
            roadmapId: params.roadmapId,
        };
    }

    return { subjectData: [], roadmapId: null };
}

function convertSubjetToCard(sections: SubjectData[]) {
    console.log(sections);
    const cards: CardData[] = sections.map((item) => ({
        title: item.subject_name,
        description: item.description,
        value: "",
        footerTitle:
            <div>
                <h3> Progreso </h3>
                <Progress.Root className="relative h-4 w-[300px] overflow-hidden rounded-full bg-gray-200" value={item.progress}>
                    <Progress.Indicator
                        className="h-full bg-blue-500 transition-transform duration-300"
                        style={{ transform: `translateX(-${100 - item.progress}%)` }}
                    />
                </Progress.Root>
            </div>,
        footerSubtitle: "",
        action: <Link to={`./exam/${item.subject_id}`}> Realizar examen </Link>
        ,
    }))
    return cards;
}
