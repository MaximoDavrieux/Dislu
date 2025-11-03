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
import { generateRoadmap } from "~/utils/roadmap.server";
import type { CourseData, RoadmapData } from "./home.courses.$courseId";
import { useEffect, useState, useMemo } from "react";
import { Spinner } from "~/components/ui/spinner";
import { motion, AnimatePresence } from "framer-motion";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "~/components/ui/tooltip";
import { AlertTriangle, Search } from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "~/components/ui/select";
import { Input } from "~/components/ui/input";

export default function CourseIndex() {
    const data = useRouteLoaderData<{ courseData: CourseData }>(
        "routes/home.courses.$courseId"
    );
    const courseUrl: URL = useLoaderData();
    if (!data) return null;

    const { courseData } = data;
    const generateResponse = useActionData<typeof action>();
    const navigation = useNavigation();

    // Estados locales
    const [loadingIds, setLoadingIds] = useState<{ [key: string]: boolean }>({});
    const [generatedIds, setGeneratedIds] = useState<{ [key: string]: boolean }>(
        () =>
            Object.fromEntries(
                courseData.roadmaps.map((r) => [r.id, r.generated])
            )
    );

    // Filtro y búsqueda
    const [filter, setFilter] = useState<"todos" | "generados" | "no-generados">(
        "todos"
    );
    const [searchTerm, setSearchTerm] = useState("");

    // Procesamos respuesta de generación
    useEffect(() => {
        if (!generateResponse) return;

        const generatedRoadmapId = generateResponse?.roadmap_id as
            | string
            | undefined;
        if (generatedRoadmapId) {
            setGeneratedIds((prev) => ({
                ...prev,
                [generatedRoadmapId]: true,
            }));
            setLoadingIds((prev) => ({
                ...prev,
                [generatedRoadmapId]: false,
            }));
        }

        const msg = generateResponse?.message ?? generateResponse?.error;
        if (msg) alert(msg);
    }, [generateResponse]);

    // Filtrado y búsqueda
    const filteredRoadmaps = useMemo(() => {
        return courseData.roadmaps.filter((r) => {
            const matchesSearch = r.name
                .toLowerCase()
                .includes(searchTerm.toLowerCase());
            const isGenerated = generatedIds[r.id] ?? r.generated;

            const matchesFilter =
                filter === "todos"
                    ? true
                    : filter === "generados"
                        ? isGenerated
                        : !isGenerated;

            return matchesSearch && matchesFilter;
        });
    }, [courseData.roadmaps, searchTerm, filter, generatedIds]);


    const cardsData = convertRoadmapToCard(
        filteredRoadmaps,
        courseUrl.pathname,
        courseData.id,
        loadingIds,
        setLoadingIds,
        generatedIds
    );

    // Límite de roadmaps
    const MAX_ROADMAPS = 5;
    const hasReachedLimit = courseData.roadmaps.length >= MAX_ROADMAPS;

    return (
        <div className="@container/main">
            {/* Controles superiores: filtro + buscador + botones */}
            <div className="flex justify-between items-center mb-6 px-5">
                {/* Sección izquierda: filtro y buscador */}
                <div className="flex items-center gap-3">
                    {/* Filtro */}
                    <Select
                        value={filter}
                        onValueChange={(val: "todos" | "generados" | "no-generados") =>
                            setFilter(val)
                        }
                    >
                        <SelectTrigger className="w-[160px] shadow-sm focus:ring-2 focus:ring-primary/30 transition-all">
                            <SelectValue placeholder="Filtrar" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="todos">Todos</SelectItem>
                            <SelectItem value="generados">Generados</SelectItem>
                            <SelectItem value="no-generados">No generados</SelectItem>
                        </SelectContent>
                    </Select>

                    {/* Buscador con icono y efecto */}
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                        <Input
                            type="text"
                            placeholder="Buscar roadmap..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-[260px] pl-9 pr-3 py-2 rounded-md shadow-sm border border-gray-300 focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                        />
                    </div>
                </div>

                {/* Sección derecha: botones */}
                <div className="flex items-center gap-2 bg-muted/40 dark:bg-muted/20 rounded px-3 py-2 shadow-sm">
                    <Button
                        asChild
                        variant="ghost"
                        className="text-base px-5 py-3 rounded"
                    >
                        <Link to="..">Volver</Link>
                    </Button>

                    <Button
                        asChild
                        variant="ghost"
                        className="text-base px-5 py-3 rounded"
                    >
                        <Link to="./users">Usuarios del curso</Link>
                    </Button>

                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <div className="flex-1 max-w-[220px] group">
                                    <Button
                                        asChild
                                        disabled={hasReachedLimit}
                                        className={`w-full rounded px-6 py-3 text-base inline-flex items-center justify-center gap-3 min-w-[180px] transition-all ${
                                            hasReachedLimit
                                                ? "bg-gray-400 text-white cursor-not-allowed"
                                                : "hover:shadow-md hover:scale-105"
                                        }`}
                                    >
                                        <Link
                                            to={
                                                hasReachedLimit
                                                    ? "#"
                                                    : "./roadmap/create"
                                            }
                                            onClick={(e) => {
                                                if (hasReachedLimit)
                                                    e.preventDefault();
                                            }}
                                        >
                                            <span className="inline-flex items-center gap-2">
                                                {hasReachedLimit && (
                                                    <motion.span
                                                        key="alert"
                                                        initial={{
                                                            scale: 0.9,
                                                            opacity: 0,
                                                        }}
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
                                        Límite de {MAX_ROADMAPS} roadmaps
                                        alcanzado
                                    </p>
                                </TooltipContent>
                            )}
                        </Tooltip>
                    </TooltipProvider>
                </div>
            </div>


            <div className="flex flex-col gap-4 md:gap-6 px-5">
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
            ],
        };
    });

    return cards;
}
