import { useLoaderData, useRouteLoaderData, Link, Form, useActionData, useNavigation } from "@remix-run/react";
import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { Button } from "~/components/ui/button";
import { SectionCards } from "~/components/section-cards";
import type { CardData } from "~/components/section-cards";
import { generateRoadmap } from "~/utils/roadmap.server";
import type { CourseData, RoadmapData } from "./home.courses.$courseId";
import { useEffect, useState } from "react";
import { Spinner } from "~/components/ui/spinner";
import { motion, AnimatePresence } from "framer-motion";

export default function CourseIndex() {
    const data = useRouteLoaderData<{ courseData: CourseData }>("routes/home.courses.$courseId");
    const courseUrl: URL = useLoaderData();
    if (!data) return null;

    const { courseData } = data;
    const generateResponse = useActionData<typeof action>();
    const navigation = useNavigation();

    // 🔹 Estado local para controlar loading por id
    const [loadingIds, setLoadingIds] = useState<{ [key: string]: boolean }>({});
    // 🔹 Estado local para controlar cuáles tarjetas ya se generaron
    const [generatedIds, setGeneratedIds] = useState<{ [key: string]: boolean }>(
        () => Object.fromEntries(courseData.roadmaps.map(r => [r.id, r.generated]))
    );

    useEffect(() => {
        if (!generateResponse) return;

        const generatedRoadmapId = generateResponse?.roadmap_id as string | undefined;
        if (generatedRoadmapId) {
            // Marcamos esa tarjeta como generada
            setGeneratedIds(prev => ({ ...prev, [generatedRoadmapId]: true }));
            // Quitamos el loading de esa tarjeta
            setLoadingIds(prev => ({ ...prev, [generatedRoadmapId]: false }));
        }

        const msg = generateResponse?.message ?? generateResponse?.error;
        if (msg) alert(msg);
    }, [generateResponse]);

    const cardsData = convertRoadmapToCard(courseData.roadmaps, courseUrl.pathname, courseData.id, loadingIds, setLoadingIds, generatedIds);

    return (
        <div className="@container/main space-y-6 py-4 md:py-6">
            <div className="@container/main flex gap-2">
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
    const formData = await request.formData();
    const body = Object.fromEntries(formData);
    const response = await generateRoadmap(request, JSON.stringify(body));

    const jsonResponse = await response.json();
    // Retornamos también el roadmap_id generado para identificar la tarjeta
    return { ...jsonResponse, roadmap_id: body.roadmap_id };
}

/* ------------------------------
   Convertimos los roadmaps a CardData
--------------------------------- */
function convertRoadmapToCard(
    sections: RoadmapData[],
    url: string,
    course_id: string,
    loadingIds: { [key: string]: boolean },
    setLoadingIds: React.Dispatch<React.SetStateAction<{ [key: string]: boolean }>>,
    generatedIds: { [key: string]: boolean }
) {
    const cards: CardData[] = sections.map((item) => {
        const isSubmitting = loadingIds[item.id] === true;
        const isGenerated = generatedIds[item.id] === true;

        const handleSubmit = () => {
            setLoadingIds(prev => ({ ...prev, [item.id]: true }));
        };

        return {
            title: item.name,
            description: item.description,
            value: "",
            footerTitle: <div>{isGenerated ? <p>Generado</p> : <p>No generado</p>}</div>,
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
            link: `${url}/roadmap/${item.id}`,
            actions: [
                <div key="upload" className="flex justify-end mt-1 pointer-events-auto">
                    {!isGenerated && item.generated === false && (
                        <Link
                            to={`${url}/roadmap/${item.id}/upload_material`}
                            className="inline-block whitespace-nowrap rounded bg-secondary px-3 py-1.5 text-white hover:bg-secondary-dark transition-colors"
                        >
                            Subir material
                        </Link>
                    )}
                </div>,

                <div key="generate" className="flex justify-end mt-1 pointer-events-auto">
                    {!isGenerated && item.materials.length > 0 && (
                        <Form method="post" onSubmit={handleSubmit}>
                            <input type="hidden" name="roadmap_id" value={item.id} />
                            <input type="hidden" name="course_id" value={course_id} />
                            <Button
                                type="submit"
                                disabled={isSubmitting}
                                className="inline-flex items-center gap-2 rounded-lg bg-primary text-white px-3 py-1.5 hover:bg-primary-dark transition-colors"
                            >
                                <AnimatePresence mode="wait" initial={false}>
                                    {isSubmitting ? (
                                        <motion.span
                                            key="loading"
                                            className="flex items-center gap-2"
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            <Spinner size={16} className="text-white" />
                                            Generando...
                                        </motion.span>
                                    ) : (
                                        <motion.span
                                            key="idle"
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            Generar
                                        </motion.span>
                                    )}
                                </AnimatePresence>
                            </Button>
                        </Form>
                    )}
                </div>,
            ],
        };
    });

    return cards;
}
