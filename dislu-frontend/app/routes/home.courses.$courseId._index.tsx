import { useLoaderData, useRouteLoaderData, Link, Form, useActionData } from "@remix-run/react";
import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { Button } from "~/components/ui/button";
import { SectionCards } from "~/components/section-cards";
import type { CardData } from "~/components/section-cards";
import { generateRoadmap } from "~/utils/roadmap.server";
import type { CourseData, RoadmapData } from "./home.courses.$courseId";
import { useEffect } from "react";
import { useNavigation } from "@remix-run/react";

export default function CourseIndex() {
    const data = useRouteLoaderData<{ courseData: CourseData }>("routes/home.courses.$courseId");
    const courseUrl: URL = useLoaderData();
    if (!data) return null;

    const { courseData } = data;
    const generateResponse = useActionData<typeof action>();

    useEffect(() => {
        if (!generateResponse) return;
        const msg = generateResponse?.message ?? generateResponse?.error;
        if (msg) alert(msg);
    }, [generateResponse]);

    const cardsData = convertRoadmapToCard(courseData.roadmaps, courseUrl.pathname, courseData.id);

    return (
        <div className="@container/main space-y-6 py-4 md:py-6">
            <div className="@container/main flex gap-2">
                {/* Limitar ancho al del contenedor y mantener mismo tamaño */}
                <Button asChild variant="secondary" className="flex-1 max-w-[160px] rounded">
                    <Link to="..">Volver</Link>
                </Button>

                <Button asChild className="flex-1 max-w-[160px] rounded">
                    <Link to="./roadmap/create">Crear nuevo roadmap +</Link>
                </Button>
            </div>

            {/* 🔹 Tarjetas */}
            <div className="flex flex-col gap-4 md:gap-6">
                <SectionCards cards={cardsData} />
            </div>
        </div>
    );
}

export async function loader({ request }: LoaderFunctionArgs) {
    return new URL(request.url);
}

export async function action({ request }: ActionFunctionArgs) {
    const body = Object.fromEntries(await request.formData());
    const response = await generateRoadmap(request, JSON.stringify(body));
    return await response.json();
}

/* ------------------------------
   Convertimos los roadmaps a CardData
--------------------------------- */
function convertRoadmapToCard(sections: RoadmapData[], url: string, course_id: string) {
    const cards: CardData[] = sections.map((item) => ({
        title: item.name,
        description: item.description,
        value: "",
        footerTitle: (
            <div>{item.generated === false ? <p>No generado</p> : <p>Generado</p>}</div>
        ),
        footerSubtitle: (
            <div>
                <p>Materiales:</p>
                <ul>
                    {item.materials.map((material, index) => (
                        <li key={index}>{material.name}</li>
                    ))}
                </ul>
            </div>
        ),
        // Link principal de la tarjeta
        link: `${url}/roadmap/${item.id}`,
        // Acciones internas
        actions: [
            <div key="upload" className="flex justify-end mt-1 pointer-events-auto">
                {item.generated === false && (
                    <Link
                        to={`${url}/roadmap/${item.id}/upload_material`}
                        className="inline-block whitespace-nowrap rounded bg-secondary px-3 py-1.5 text-white hover:bg-secondary-dark transition-colors"
                    >
                        Subir material
                    </Link>
                )}
            </div>,

            <div key="generate" className="flex justify-end mt-1 pointer-events-auto">
                <Form method="post">
                    {item.materials.length > 0 ? (
                        <>
                            <input type="hidden" name="roadmap_id" value={item.id} />
                            <input type="hidden" name="course_id" value={course_id} />
                            <Button
                                type="submit"
                                className="inline-block rounded-lg bg-primary text-white px-3 py-1.5 hover:bg-primary-dark transition-colors rounded"
                            >
                                Generar
                            </Button>
                        </>
                    ) : (
                        <Button
                            type="submit"
                            disabled
                            className="inline-block rounded-lg bg-muted text-muted-foreground px-3 py-1.5 rounded"
                        >
                            Generar
                        </Button>
                    )}
                </Form>
            </div>,
        ],
    }));

    return cards;
}
