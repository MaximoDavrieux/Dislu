import {
    useLoaderData,
    useRouteLoaderData,
    Link,
    Form,
    useActionData,
    useNavigation,
} from "@remix-run/react";
import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { Button } from "~/components/ui/button";
import { SectionCards } from "~/components/section-cards";
import type { CardData } from "~/components/section-cards";
import {disableRoadmap, generateRoadmap} from "~/utils/roadmap.server";
import type { CourseData, RoadmapData, Handle } from "./home.courses.$courseId";
import { useEffect, useState, useMemo } from "react";
import { Spinner } from "~/components/ui/spinner";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "~/components/ui/tooltip";
import { AlertTriangle, Search, ChevronDown } from "lucide-react";
import { Input } from "~/components/ui/input";
import { useSearchParams } from "@remix-run/react";
import { motion, AnimatePresence } from "framer-motion";
import { Role } from "./types";
import {RoadmapCards} from "~/components/roadmap-cards";


export default function CourseIndex() {
    const data = useRouteLoaderData<{ courseData: CourseData }>(
        "routes/home.courses.$courseId"
    );
    const courseUrl: URL = useLoaderData();
    if (!data) return null;

    const {courseData} = data;
    const generateResponse = useActionData<typeof action>();
    const navigation = useNavigation();

    const [loadingIds, setLoadingIds] = useState<{ [key: string]: boolean }>({});
    const [generatedIds, setGeneratedIds] = useState<{ [key: string]: boolean }>(
        () =>
            Object.fromEntries(
                courseData.roadmaps.map((r) => [r.id, r.generated])
            )
    );

    // 🔹 Estado local de roadmaps para manejar borrado en UI
    const [roadmaps, setRoadmaps] = useState(courseData.roadmaps);

    // 🔹 Estados del filtro y buscador
    const [searchTerm, setSearchTerm] = useState("");
    const [filter, setFilter] = useState<"todos" | "generados" | "no-generados">(
        "todos"
    );
    const [filterOpen, setFilterOpen] = useState(false);

    // 🔹 Procesamos respuesta de generación o borrado
    useEffect(() => {
        if (!generateResponse) return;

        // Si se generó un roadmap
        const generatedRoadmapId = generateResponse?.roadmap_id as
            | string
            | undefined;
        if (generatedRoadmapId && generateResponse.success !== true) {
            setGeneratedIds((prev) => ({
                ...prev,
                [generatedRoadmapId]: true,
            }));
            setLoadingIds((prev) => ({
                ...prev,
                [generatedRoadmapId]: false,
            }));
        }

        // Si se borró un roadmap
        if (generateResponse.success && generateResponse.action_type === "delete") {
            setRoadmaps((prev) =>
                prev.filter((r) => r.id !== generateResponse.roadmap_id)
            );
        }

        const msg = generateResponse?.message ?? generateResponse?.error;
        if (msg) console.error(msg); // Usar console.error en lugar de alert
    }, [generateResponse]);

    // Filtramos roadmaps usando el estado local
    const filteredRoadmaps = useMemo(() => {
        return roadmaps.filter((r) => {
            const matchesSearch = r.name
                .toLowerCase()
                .includes(searchTerm.toLowerCase());

            const matchesFilter =
                filter === "todos"
                    ? true
                    : filter === "generados"
                        ? generatedIds[r.id]
                        : !generatedIds[r.id];

            return matchesSearch && matchesFilter;
        });
    }, [roadmaps, searchTerm, filter, generatedIds]);

    const cardsData = convertRoadmapToCard(
        filteredRoadmaps,
        courseUrl.pathname,
        courseData.id,
        loadingIds,
        setLoadingIds,
        generatedIds
    );

    const MAX_ROADMAPS = 5;
    const hasReachedLimit = roadmaps.length >= MAX_ROADMAPS;

    const [searchParams] = useSearchParams();
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    useEffect(() => {
        const msg = searchParams.get("success");
        if (msg) {
            setSuccessMessage(msg);
            const timer = setTimeout(() => setSuccessMessage(null), 4000);
            return () => clearTimeout(timer);
        }
    }, [searchParams]);

    return (
        <div className="@container/main  ">
            <AnimatePresence>
                {successMessage && (
                    <motion.div
                        initial={{opacity: 0, x: 50, y: -10}}
                        animate={{opacity: 1, x: 0, y: 0}}
                        exit={{opacity: 0, x: 50, y: -10}}
                        transition={{duration: 0.3}}
                        className="fixed top-6 right-6 z-50 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg"
                    >
                        {successMessage}
                    </motion.div>
                )}
            </AnimatePresence>
            <div className={" px-6 mx-12"}>
                <div className={`flex flex-row justify-between my-8 py-2 border-b-2 `}>
                    <h2 className={"text-3xl font-extrabold text-[hsl(var(--foreground))] inline"}>Roadmaps del
                        Curso</h2>
                    <div className="flex justify-end items-center bg-muted/40 dark:bg-muted/20 shadow-sm h-min">
                        {/* Botón Usuarios */}
                        <Button
                            asChild
                            variant={"ghost"}
                            className={`text-base px-5 py-3 hover:shadow-md hover:scale-105 ${courseData.student.role === Role.PROFESSOR ? "rounded-l" : "rounded"} bg-muted/40 dark:bg-muted/20 shadow-sm`}
                        >
                            <Link to="./users">Miembros del curso</Link>
                        </Button>
                        <Button
                            asChild
                            variant={"ghost"}
                            className={`text-base px-5 py-3 hover:shadow-md hover:scale-105 ${courseData.student.role === Role.PROFESSOR ? "" : "hidden"} bg-muted/40 dark:bg-muted/20 shadow-sm`}
                        >
                            <Link to="./metrics">Metricas</Link>
                        </Button>
                        {/* Botón Crear roadmap */}
                        {courseData?.student?.role === Role.PROFESSOR ? (
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>

                                        <div className="flex-1 max-w-[220px] group">
                                            <Button
                                                asChild
                                                disabled={hasReachedLimit}
                                                className={`w-full rounded-r px-6 py-3 text-base inline-flex items-center justify-center gap-3 min-w-[180px] transition-all ${hasReachedLimit
                                                    ? "bg-gray-400 text-white cursor-not-allowed"
                                                    : "hover:shadow-md hover:scale-105"
                                                }`}
                                            >
                                                <Link
                                                    to={hasReachedLimit ? "#" : "./roadmap/create"}
                                                    onClick={(e) => {
                                                        if (hasReachedLimit) e.preventDefault();
                                                    }}
                                                >
                                                <span className="inline-flex items-center gap-2">
                                                    {hasReachedLimit && (
                                                        <motion.span
                                                            key="alert"
                                                            initial={{scale: 0.9, opacity: 0}}
                                                            whileHover={{
                                                                scale: [0.9, 1, 0.9],
                                                                opacity: 1,
                                                            }}
                                                            transition={{
                                                                duration: 1,
                                                                repeat: Infinity,
                                                            }}
                                                            className="flex items-center"
                                                        >
                                                            <AlertTriangle
                                                                size={18}
                                                                className="text-yellow-400"
                                                            />
                                                        </motion.span>
                                                    )}
                                                    Crear nuevo roadmap +
                                                </span>
                                                </Link>
                                            </Button>
                                        </div>
                                    </TooltipTrigger>

                                    {hasReachedLimit && (
                                        <TooltipContent side="top">
                                            <p className="text-sm">
                                                Límite de {MAX_ROADMAPS} roadmaps alcanzado
                                            </p>
                                        </TooltipContent>
                                    )}
                                </Tooltip>
                            </TooltipProvider>
                        ) : (<></>)}
                    </div>
                </div>
                <div className="grid gap-6 grid-cols-1">
                    <RoadmapCards cards={cardsData}/>
                </div>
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

    if (!body.roadmap_id) {
        return new Response(JSON.stringify({ error: "Falta el ID del roadmap." }), { status: 400 });
    }

    if (body.action_type === "delete") {
        try {
            await disableRoadmap(request, body.roadmap_id as string);
            return { success: true, roadmap_id: body.roadmap_id, action_type: "delete", message: "Roadmap eliminado correctamente." };
        } catch (err: any) {
            return { error: err.message || "Error al eliminar el roadmap." };
        }
    }

    const response = await generateRoadmap(request, JSON.stringify(body));
    const jsonResponse = await response.json();
    return { ...jsonResponse, roadmap_id: body.roadmap_id };
}

function convertRoadmapToCard(
    sections: RoadmapData[],
    url: string,
    course_id: string,
    loadingIds: { [key: string]: boolean },
    setLoadingIds: React.Dispatch<
        React.SetStateAction<{ [key: string]: boolean }>
    >,
    generatedIds: { [key: string]: boolean }
) {
    const cards: CardData[] = sections.map((item) => {
        const isSubmitting = loadingIds[item.id] === true;
        const isGenerated = generatedIds[item.id] === true;

        const handleSubmit = () => {
            setLoadingIds((prev) => ({ ...prev, [item.id]: true }));
        };

        return {
            title: item.name,
            description: item.description,
            value: "",
            footerTitle: (
                <div>{isGenerated ? <p>Generado</p> : <p>No generado</p>}</div>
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
            link: `${url}/roadmap/${item.id}`,
            actions: [
                <div
                    key="upload"
                    className="flex justify-end mt-1 pointer-events-auto"
                >
                    {!isGenerated && item.generated === false && (
                        <Link
                            to={`${url}/roadmap/${item.id}/upload_material`}
                            className="inline-block whitespace-nowrap rounded bg-secondary px-3 py-1.5 text-white hover:bg-secondary-dark transition-colors"
                        >
                            Subir material
                        </Link>
                    )}
                </div>,

                <div
                    key="generate"
                    className="flex justify-end mt-1 pointer-events-auto"
                >
                    {!isGenerated && item.materials.length > 0 && (
                        <Form method="post" onSubmit={handleSubmit}>
                            <input
                                type="hidden"
                                name="roadmap_id"
                                value={item.id}
                            />
                            <input
                                type="hidden"
                                name="course_id"
                                value={course_id}
                            />
                            <Button
                                type="submit"
                                disabled={isSubmitting}
                                className="inline-flex items-center gap-2 rounded bg-primary text-white px-3 py-1.5 hover:bg-primary-dark transition-colors"
                            >
                                <AnimatePresence mode="wait" initial={false}>
                                    {isSubmitting ? (
                                        <motion.span
                                            key="loading"
                                            className="flex items-center gap-2"
                                            initial={{
                                                opacity: 0,
                                                scale: 0.95,
                                            }}
                                            animate={{
                                                opacity: 1,
                                                scale: 1,
                                            }}
                                            exit={{
                                                opacity: 0,
                                                scale: 0.95,
                                            }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            <Spinner
                                                size={16}
                                                className="text-white"
                                            />
                                            Generando...
                                        </motion.span>
                                    ) : (
                                        <motion.span
                                            key="idle"
                                            initial={{
                                                opacity: 0,
                                                scale: 0.95,
                                            }}
                                            animate={{
                                                opacity: 1,
                                                scale: 1,
                                            }}
                                            exit={{
                                                opacity: 0,
                                                scale: 0.95,
                                            }}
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

                //borrado de roadmap
                <div key="delete" className="flex justify-end mt-1 pointer-events-auto">
                    <Form method="post">
                        <input type="hidden" name="roadmap_id" value={item.id} />
                        <input type="hidden" name="action_type" value="delete" />
                        <Button
                            type="submit"
                            variant="destructive"
                            className="inline-flex items-center gap-2 rounded bg-red-600 text-white px-3 py-1.5 hover:bg-red-700 transition-colors"
                        >
                            Eliminar
                        </Button>
                    </Form>
                </div>
            ],
        };
    });

    return cards;
}
