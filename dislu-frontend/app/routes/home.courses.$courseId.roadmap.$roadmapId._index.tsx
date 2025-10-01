import { RoadmapData, SubjectData } from "./home.courses.$courseId";
import { SectionCards } from "~/components/section-cards";
import { Link, Links, Params } from "@remix-run/react";
import { CardData } from "~/components/section-cards";
import * as Progress from "@radix-ui/react-progress";
import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { CourseData } from "./home.courses.$courseId";
import { useRouteLoaderData } from "@remix-run/react";
import { useLoaderData } from "@remix-run/react";
import { fetchUserRoadmapData } from "~/utils/roadmap.server";
import { Form } from "@remix-run/react";
import { Button } from "~/components/ui/button";
import { generateExam } from "~/utils/subject.server";
import { useActionData } from "@remix-run/react";
import { useEffect } from "react";
import { CardHeader, CardTitle } from "~/components/ui/card";
export default function Roadmap() {

    const data = useRouteLoaderData<{ courseData: CourseData }>("routes/home.courses.$courseId");
    if (!data) return null;

    const { subjectData, roadmapId } = useLoaderData<{ subjectData: SubjectData[], roadmapId: string | null }>();

    const { courseData } = data;

    const roadmapData = courseData.roadmaps.find(roadmap => roadmap.id == roadmapId);

    const dummy_subject: SubjectData[] = subjectData;

    const generateResponse = useActionData<typeof action>();

    useEffect(() => {
        console.log("Generate response" + data);
        if (!generateResponse) return;

        const msg = generateResponse?.message ?? generateResponse?.error;
        console.log(msg);
        if (msg) alert(msg);
    }
        , [generateResponse]);



    const cardsData = convertSubjetToCard(dummy_subject);

    return (
        <div className="@container/main space-y-6 py-4 md:py-6">
            <CardHeader>
                <CardTitle className="text-2xl">{roadmapData?.name}</CardTitle>
            </CardHeader>
            <div className="@container/main flex gap-2">
                <Button asChild variant="secondary" className="flex-1 max-w-[160px]">
                    <Link to="..">Volver</Link>
                </Button>
                <Button asChild className="flex-1 max-w-[160px]">
                    <Link to="./chatbot">Chatbot </Link>
                </Button>
            </div>


            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">

                <SectionCards cards={cardsData} />
            </div>
        </div>
    )
}
export async function loader({ request, params }: LoaderFunctionArgs) {
    if (params.roadmapId) {
        const subjectData: SubjectData[] = await (await fetchUserRoadmapData(request, params.roadmapId)).json();
        //console.log(subjectData)
        console.log(subjectData);
        return {
            subjectData,
            roadmapId: params.roadmapId,
        };
    }

    return { subjectData: [], roadmapId: null };
}

export async function action({ request }: ActionFunctionArgs) {

    const body = Object.fromEntries(await request.formData());
    console.log(body);
    const response = await generateExam(request, JSON.stringify(body));

    console.log("Generacion de examen", response);
    return await response.json();

}

function convertSubjetToCard(sections: SubjectData[]) {
    const cards: CardData[] = sections.map((item) => ({
        title: item.subject_name,
        description: item.description,
        value: <ul className="">

            {item.exams.map((exam) =>
            (
                <li key={exam.id}>
                    <Link to={`./exam/${exam.id}`}> Realizar examen {exam.id}</Link>]
                </li>
            )
            )}
        </ul>,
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
        actions: [

            <div key="generate" className="flex justify-end mt-1 pointer-events-auto">
                <Form method="post">
                    <input type="hidden" name="subject_id" value={item.subject_id} />
                    <Button type="submit"
                        className="inline-block rounded-lg bg-primary text-white px-3 py-1.5 hover:bg-primary-dark transition-colors"
                    >
                        Generar nuevo examen
                    </Button>

                </Form>
            </div>
            ,
        ]
    }))
    return cards;
}
