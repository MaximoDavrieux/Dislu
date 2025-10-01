import { useLoaderData, useMatches, useRouteLoaderData } from "@remix-run/react";
import { Form, Link, Outlet } from "@remix-run/react";
import { loader as parenparentLoaderr } from "./home.courses.$courseId";
import { CourseData } from "./home.courses.$courseId";
import { RoadmapData } from "./home.courses.$courseId";
import { CardData } from "~/components/section-cards";
import { SectionCards } from "~/components/section-cards";
import { convertDataToCard } from "~/utils/commons.server";
import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { Button } from "~/components/ui/button";
import { generateRoadmap } from "~/utils/roadmap.server";
import { useEffect } from "react";
import { useActionData } from "@remix-run/react";
import { useNavigation } from "@remix-run/react";
export default function courseIndex() {

    const data = useRouteLoaderData<{ courseData: CourseData }>("routes/home.courses.$courseId");
    const courseUrl: URL = useLoaderData();
    if (!data) return null; // in case route didn't load yet
    const { courseData } = data;
    const generateResponse = useActionData<typeof action>();

    useEffect(() => {
        console.log("Generate response" + data);
        if (!generateResponse) return;

        const msg = generateResponse?.message ?? generateResponse?.error;
        console.log(msg);
        if (msg) alert(msg);
    }
        , [generateResponse]);

    const cardsData = convertRoadmapToCard(courseData.roadmaps, courseUrl.pathname,
        courseData.id);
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

            <Link to='./roadmap/create' className="bg-green-800 " > Crear nuevo roadmap + </Link>

        </div>

    )
}
export async function loader({ request }: LoaderFunctionArgs) {
    const url = new URL(request.url);
    return url;
}

export async function action({ request }: ActionFunctionArgs) {
    const body = Object.fromEntries(await request.formData());
    console.log(body);
    const response = await generateRoadmap(request, JSON.stringify(body));

    console.log("Generacion de roadmap", response);
    return await response.json();
}

//TODO: Esto es feo y repetido por varios lugares.
//Habria que ver si se puede generalizar lindo
function convertRoadmapToCard(sections: RoadmapData[], url: string, course_id: string) {
    const cards: CardData[] = sections.map((item) => ({
        title: item.name,
        description: item.description,
        value: "",
        footerTitle: <div>
            {item.generated == false ? <p>No generado</p> : <p> Generado</p>}
        </div>,
        footerSubtitle: <div>
            <ul>

                <p> Materiales: </p>
                {item.materials.map((material, index) => (
                    <li key={index}>{material.name}</li>
                ))
                }
            </ul>
        </div>,
        actions: [
            <Link to={`${url}/roadmap/${item.id}`}>Ver</Link>,
            <div>
                {item.generated == false ? <Link to={`${url}/roadmap/${item.id}/upload_material`}>Subir material</Link> : null}
            </div>,
            <div>
                <Form method="post">
                    {item.materials.length > 0 ? (
                        <div>
                            <input type="hidden" name="roadmap_id" value={item.id} />
                            <input type="hidden" name="course_id" value={course_id} />
                            <Button type="submit" className="bg-lime-800">
                                Generar
                            </Button>

                        </div>
                    ) :
                        (
                            <Button type="submit" disabled value={item.id} className="bg-transparent">
                                Generar
                            </Button>
                        )
                    }
                </Form>

            </div>
        ]




    }))
    return cards;
}
