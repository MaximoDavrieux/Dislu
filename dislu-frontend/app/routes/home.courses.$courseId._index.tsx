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
import { generateRoadmap, disableRoadmap } from "~/utils/roadmap.server";
import type { CourseData, RoadmapData } from "./home.courses.$courseId";
import { useEffect, useState, useMemo } from "react";
import { Spinner } from "~/components/ui/spinner";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "~/components/ui/tooltip";
import { AlertTriangle } from "lucide-react";
import { useSearchParams } from "@remix-run/react";
import { motion, AnimatePresence } from "framer-motion";
import { Role } from "./types";
import { RoadmapCards } from "~/components/roadmap-cards";
import {ConfirmDialog} from "~/components/ui/confirm-dialog";
import { Trash2 } from "lucide-react";


export default function CourseIndex() {
    const data = useRouteLoaderData<{ courseData: CourseData }>(
        "routes/home.courses.$courseId"
    );
    const courseUrl: URL = useLoaderData();
    if (!data) return null;

    const { courseData } = data;
    const generateResponse = useActionData<typeof action>();
    const navigation = useNavigation();

    const [loadingIds, setLoadingIds] = useState<{ [key: string]: boolean }>({});
    const [generatedIds, setGeneratedIds] = useState<{ [key: string]: boolean }>(
        () => Object.fromEntries(courseData.roadmaps.map((r) => [r.id, r.generated]))
    );

    // 🔹 Estado local de roadmaps
    const [roadmaps, setRoadmaps] = useState<RoadmapData[]>(courseData.roadmaps);

    // Helper
    const updateRoadmaps = (updater: (prev: RoadmapData[]) => RoadmapData[]) => {
        setRoadmaps(updater);
    };

    const [searchTerm, setSearchTerm] = useState("");
    const [filter, setFilter] = useState<"todos" | "generados" | "no-generados">(
        "todos"
    );
    const [filterOpen, setFilterOpen] = useState(false);

    // Procesamos respuesta de generación / borrado
    useEffect(() => {
        if (!generateResponse) return;

        const generatedRoadmapId = generateResponse?.roadmap_id as string | undefined;
        if (generatedRoadmapId && generateResponse.success !== true) {
            setGeneratedIds((prev) => ({ ...prev, [generatedRoadmapId]: true }));
            setLoadingIds((prev) => ({ ...prev, [generatedRoadmapId]: false }));
        }

        // 🔹 Aquí actualizamos localmente tras delete
        if (generateResponse.success && generateResponse.action_type === "delete") {
            updateRoadmaps((prev) =>
                prev.filter((r) => r.id !== generateResponse.roadmap_id)
            );
        }

        const msg = generateResponse?.message ?? generateResponse?.error;
        if (msg) console.error(msg);
    }, [generateResponse]);

    // Filtrado local
    const filteredRoadmaps = useMemo(() => {
        const userRole = courseData.student.role;

        return roadmaps.filter((r) => {
            const isGenerated = generatedIds[r.id] === true;

            // ✅ Si NO es profesor → ocultar "No generados"
            if (userRole !== Role.PROFESSOR && !isGenerated) {
                return false;
            }

            // Filtro de búsqueda
            const matchesSearch = r.name.toLowerCase().includes(searchTerm.toLowerCase());

            // Filtro manual (todos / generados / no-generados)
            const matchesFilter =
                filter === "todos"
                    ? true
                    : filter === "generados"
                        ? isGenerated
                        : !isGenerated;

            return matchesSearch && matchesFilter;
        });
    }, [roadmaps, searchTerm, filter, generatedIds, courseData.student.role]);

    const cardsData = convertRoadmapToCard(
        filteredRoadmaps,
        courseUrl.pathname,
        courseData.id,
        loadingIds,
        setLoadingIds,
        generatedIds,
        updateRoadmaps,
        courseData // <--- ahora pasamos courseData completo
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
        <div className="@container/main">
            <AnimatePresence>
                {successMessage && (
                    <motion.div
                        initial={{ opacity: 0, x: 50, y: -10 }}
                        animate={{ opacity: 1, x: 0, y: 0 }}
                        exit={{ opacity: 0, x: 50, y: -10 }}
                        transition={{ duration: 0.3 }}
                        className="fixed top-6 right-6 z-50 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg"
                    >
                        {successMessage}
                    </motion.div>
                )}
            </AnimatePresence>
            <div className="px-6 mx-12">
                <div className="flex flex-row justify-between my-8 py-2 border-b-2">
                    <h2 className="text-3xl font-extrabold text-[hsl(var(--foreground))] inline">
                        Roadmaps del Curso
                    </h2>
                    <div className="flex justify-end items-center bg-muted/40 dark:bg-muted/20 shadow-sm h-min">
                        <Button
                            asChild
                            variant={"ghost"}
                            className={`text-base px-5 py-3 hover:shadow-md hover:scale-105 ${
                                courseData.student.role === Role.PROFESSOR ? "rounded-l" : "rounded"
                            } bg-muted/40 dark:bg-muted/20 shadow-sm`}
                        >
                            <Link to="./users">Miembros del curso</Link>
                        </Button>
                        <Button
                            asChild
                            variant={"ghost"}
                            className={`text-base px-5 py-3 hover:shadow-md hover:scale-105 ${
                                courseData.student.role === Role.PROFESSOR ? "" : "hidden"
                            } bg-muted/40 dark:bg-muted/20 shadow-sm`}
                        >
                            <Link to="./metrics">Metricas</Link>
                        </Button>
                        {courseData?.student?.role === Role.PROFESSOR && (
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <div className="flex-1 max-w-[220px] group">
                                            <Button
                                                asChild
                                                disabled={hasReachedLimit}
                                                className={`w-full rounded-r px-6 py-3 text-base inline-flex items-center justify-center gap-3 min-w=[180px] transition-all ${
                                                    hasReachedLimit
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
                                                                initial={{ scale: 0.9, opacity: 0 }}
                                                                whileHover={{
                                                                    scale: [0.9, 1, 0.9],
                                                                    opacity: 1,
                                                                }}
                                                                transition={{ duration: 1, repeat: Infinity }}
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
                        )}
                    </div>
                </div>
                <div className="grid gap-6 grid-cols-1">
                    <RoadmapCards cards={cardsData} />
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

            return {
                success: true,
                action_type: "delete",
                roadmap_id: body.roadmap_id,
                message: "Roadmap eliminado correctamente."
            };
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
    setLoadingIds: React.Dispatch<React.SetStateAction<{ [key: string]: boolean }>>,
    generatedIds: { [key: string]: boolean },
    setRoadmaps: (updater: (prev: RoadmapData[]) => RoadmapData[]) => void,
    courseData: CourseData // <-- ahora recibimos courseData completo
) {
    return sections.map((item) => {
        const isSubmitting = loadingIds[item.id] === true;
        const isGenerated = generatedIds[item.id] === true;

        const handleSubmit = () => {
            setLoadingIds((prev) => ({ ...prev, [item.id]: true }));
        };

        // Rol del usuario
        const userRole = courseData?.student?.role;

        return {
            id: item.id,
            title: item.name,
            description: item.description,
            value: "",
            footerTitle: isGenerated ? "Generado" : "No generado",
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
                    key="actions-wrapper"
                    className="flex flex-col items-end space-y-1 relative pointer-events-auto"
                >
                    {/* ---------------- SUBIR MATERIAL ---------------- */}
                    {!isGenerated && item.generated === false && (
                        <div className="flex justify-end w-full">
                            <Link
                                key="link-upload"
                                to={`${url}/roadmap/${item.id}/upload_material`}
                                className="inline-block whitespace-nowrap rounded bg-secondary px-3 py-1.5 text-white hover:bg-secondary-dark transition-colors"
                            >
                                Subir material
                            </Link>
                        </div>
                    )}

                    {/* ---------------- GENERAR ---------------- */}
                    {!isGenerated && item.materials.length > 0 && (
                        <div className="flex justify-end w-full">
                            <Form method="post" onSubmit={handleSubmit}>
                                <input type="hidden" name="roadmap_id" value={item.id} />
                                <input type="hidden" name="course_id" value={course_id} />
                                <Button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="inline-flex items-center gap-2 rounded bg-primary text-white px-3 py-1.5 hover:bg-primary-dark transition-colors"
                                >
                                    {isSubmitting ? "Generando..." : "Generar"}
                                </Button>
                            </Form>
                        </div>
                    )}

                    {/* ---------------- ELIMINAR ---------------- */}
                    {(() => {
                        // SOLO se muestra si es profesor
                        if (userRole !== Role.PROFESSOR) return null;

                        const hasOtherActions =
                            (!isGenerated && item.generated === false) || // subir material
                            (!isGenerated && item.materials.length > 0);  // generar

                        return (
                            <div
                                className={
                                    hasOtherActions
                                        ? "flex justify-end w-full"
                                        : "absolute top-2 right-2"
                                }
                            >
                                {!isSubmitting && (
                                    <>
                                        <ConfirmDialog
                                            message={`¿Seguro que querés eliminar el roadmap "${item.name}"?`}
                                            onConfirm={async () => {
                                                setRoadmaps((prev) =>
                                                    prev.filter((r) => r.id !== item.id)
                                                );
                                                await new Promise((res) => setTimeout(res, 200));
                                                setLoadingIds((prev) => ({
                                                    ...prev,
                                                    [item.id]: true,
                                                }));

                                                const form = document.getElementById(
                                                    `delete-form-${item.id}`
                                                ) as HTMLFormElement;
                                                form?.submit();
                                            }}
                                            trigger={(open) => (
                                                <Button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        open();
                                                    }}
                                                    variant="ghost"
                                                    className="p-1 h-auto w-auto text-red-600 hover:bg-red-100 rounded-full"
                                                >
                                                    <Trash2 size={18} />
                                                </Button>
                                            )}
                                        />

                                        <Form
                                            method="post"
                                            id={`delete-form-${item.id}`}
                                            className="hidden"
                                        >
                                            <input
                                                type="hidden"
                                                name="roadmap_id"
                                                value={item.id}
                                            />
                                            <input
                                                type="hidden"
                                                name="action_type"
                                                value="delete"
                                            />
                                        </Form>
                                    </>
                                )}
                                {/* CIERRE DE PROFESOR */}
                            </div>
                        );
                    })()}
                </div>
            ],
        };
    });
}
