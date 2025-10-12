import { RoadmapData, SubjectData, CourseData } from "./home.courses.$courseId";
import { SectionCards } from "~/components/section-cards";
import { Link } from "@remix-run/react";
import { CardData } from "~/components/section-cards";
import * as Progress from "@radix-ui/react-progress";
import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { useRouteLoaderData, useLoaderData, Form } from "@remix-run/react";
import { fetchUserRoadmapData } from "~/utils/roadmap.server";
import { Button } from "~/components/ui/button";
import { generateExam } from "~/utils/subject.server";
import { useActionData } from "@remix-run/react";
import { useEffect, useState, useRef } from "react";
import { CardHeader, CardTitle } from "~/components/ui/card";
import { Spinner } from "~/components/ui/spinner";
import { motion, AnimatePresence } from "framer-motion";

export default function Roadmap() {
    const data = useRouteLoaderData<{ courseData: CourseData }>(
        "routes/home.courses.$courseId"
    );
    if (!data) return null;

    const { subjectData, roadmapId } = useLoaderData<{
        subjectData: SubjectData[];
        roadmapId: string | null;
    }>();

    const { courseData } = data;
    const roadmapData = courseData.roadmaps.find((r) => r.id === roadmapId);

    const dummy_subject: SubjectData[] = subjectData;

    const generateResponse = useActionData<typeof action>();

    // 🔹 Estado local para controlar loading por subject_id
    const [loadingIds, setLoadingIds] = useState<{ [key: string]: boolean }>({});

    // 🔹 Ref para guardar conteo previo de exams por subject_id
    const prevExamsRef = useRef<{ [key: string]: number }>({});

    // 🔹 Inicializamos el ref
    useEffect(() => {
        dummy_subject.forEach((s) => {
            if (!(s.subject_id in prevExamsRef.current)) {
                prevExamsRef.current[s.subject_id] = s.exams.length;
            }
        });
    }, [dummy_subject]);

    // 🔹 Detectamos cambios en exams y liberamos spinners
    useEffect(() => {
        dummy_subject.forEach((s) => {
            const prevCount = prevExamsRef.current[s.subject_id] ?? 0;
            const currentCount = s.exams.length;

            if (currentCount > prevCount) {
                setLoadingIds((prev) => ({ ...prev, [s.subject_id]: false }));
            }

            prevExamsRef.current[s.subject_id] = currentCount;
        });
    }, [dummy_subject]);

    // 🔹 Procesamos respuesta de acción (opcional alerta)
    useEffect(() => {
        if (!generateResponse) return;
        const msg = generateResponse?.message ?? generateResponse?.error;
        if (msg) alert(msg);
    }, [generateResponse]);

    const cardsData = convertSubjectToCard(dummy_subject, loadingIds, setLoadingIds);

    return (
        <div className="@container/main space-y-6 py-4 md:py-6 ">
            {/*<CardHeader>
                <CardTitle className="text-2xl">{roadmapData?.name}</CardTitle>
<<<<<<< HEAD
            </CardHeader>

            <div className="@container/main flex gap-2">
                <Button asChild variant="secondary" className="flex-1 max-w-[160px] rounded">
=======
            </CardHeader>*/}
            <h1 className="text-xl font-bold ml-5">{roadmapData?.name}</h1>
            <div className="@container/main flex gap-2 ml-5">
                <Button asChild variant="secondary" className="flex-1 max-w-[160px]">
                    <Link to="..">Volver</Link>
                </Button>
                <Button asChild className="flex-1 max-w-[160px] rounded">
                    <Link to="./chatbot">Chatbot</Link>
                </Button>
            </div>

            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                <SectionCards cards={cardsData} />
            </div>
        </div>
    );
}

export async function loader({ request, params }: LoaderFunctionArgs) {
    if (params.roadmapId) {
        const subjectData: SubjectData[] = await (
            await fetchUserRoadmapData(request, params.roadmapId)
        ).json();

        return {
            subjectData,
            roadmapId: params.roadmapId,
        };
    }

    return { subjectData: [], roadmapId: null };
}

export async function action({ request }: ActionFunctionArgs) {
    const body = Object.fromEntries(await request.formData());
    const response = await generateExam(request, JSON.stringify(body));

    return { ...(await response.json()), subject_id: body.subject_id };
}

function convertSubjectToCard(
    sections: SubjectData[],
    loadingIds: { [key: string]: boolean },
    setLoadingIds: React.Dispatch<React.SetStateAction<{ [key: string]: boolean }>>
) {
    const cards: CardData[] = sections.map((item) => {
        const isSubmitting = loadingIds[item.subject_id] === true;

        const handleSubmit = () => {
            setLoadingIds((prev) => ({ ...prev, [item.subject_id]: true }));
        };

        return {
            title: item.subject_name,
            description: item.description,
            value: (
                <ul className="ml-4 list-disc space-y-1">
                    {item.exams.map((exam) => (
                        <li key={exam.id} className="ml-4 list-disc">
                            <Link
                                to={`./exam/${exam.id}`}
                                className="text-[var(--text)] dark:text-white hover:underline"
                            >
                                Realizar examen {exam.id}
                            </Link>
                        </li>
                    ))}
                </ul>
            ),
            footerTitle:
                item.exams.length > 0 ? (
                    <div>
                        <div className="flex">
                            <CardTitle>Progreso:</CardTitle>
                            <h2 className="font-bold"> {item.progress} </h2>
                        </div>
                        <p> {item.justification}</p>
                        <Progress.Root
                            className="relative h-4 w-[300px] overflow-hidden rounded-full bg-gray-200"
                            value={item.progress}
                        >
                            <Progress.Indicator
                                className="h-full bg-blue-500 transition-transform duration-300"
                                style={{ transform: `translateX(-${100 - item.progress}%)` }}
                            />{" "}
                            {item.progress}%
                        </Progress.Root>
                    </div>
                ) : null,
            footerSubtitle: "",
            actions: [
                <div key="generate" className="flex justify-end mt-1 pointer-events-auto">
                    <Form method="post" onSubmit={handleSubmit}>
                        <input type="hidden" name="subject_id" value={item.subject_id} />
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="inline-flex items-center gap-2 rounded bg-primary text-white px-4 py-2 hover:bg-primary-dark transition-colors min-w-[180px]"
                        >
                            <AnimatePresence mode="wait" initial={false}>
                                {isSubmitting ? (
                                    <motion.span
                                        key="loading"
                                        className="flex items-center gap-2 text-gray-300"
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <Spinner size={16} className="text-gray-300" />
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
                                        Generar nuevo examen
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </Button>
                    </Form>
                </div>,
            ],
        };
    });

    return cards;
}
