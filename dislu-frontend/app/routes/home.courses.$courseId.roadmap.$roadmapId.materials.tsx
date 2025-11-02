import { LoaderFunctionArgs } from "@remix-run/node";
import { Link, useLoaderData } from "@remix-run/react";
import { fetchRoadmapMaterials } from "~/utils/roadmap.server";
import { RoadmapMaterial } from "~/utils/types.server";
import React, { useEffect, useRef, useState, Suspense } from "react";
import { Button } from "~/components/ui/button";
import {
    Select,
    SelectTrigger,
    SelectContent,
    SelectItem,
    SelectValue,
} from "~/components/ui/select";
import { Loader2 } from "lucide-react";
import ChatPage from "~/components/chatbot";

// import react-pdf dinamicamente (solo en client)
const PDFViewer = React.lazy(() => import("~/components/PDFViewer/PDFViewer.client"));

export async function loader({ request, params }: LoaderFunctionArgs) {
    if (params.roadmapId) {
        const materials: RoadmapMaterial[] = await (
            await fetchRoadmapMaterials(request, params.roadmapId)
        ).json();
        if (materials.length > 0)
            return { materials, roadmapId: params.roadmapId };
        else throw { message: "El roadmap no tiene materiales cargados" };
    } else throw { message: "Este no es un roadmap existente" };
}

export default function Materials() {
    const { materials, roadmapId } = useLoaderData<{
        materials: RoadmapMaterial[];
        roadmapId: string;
    }>();
    const [selected, setSelected] = useState<RoadmapMaterial | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [viewerWidth, setViewerWidth] = useState(0);
    const [viewerHeight, setViewerHeight] = useState(600);
    const topBarRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // altura dinámica del visor
    useEffect(() => {
        const updateSize = () => {
            const topBarHeight = topBarRef.current?.offsetHeight ?? 0;
            const availableHeight = window.innerHeight - topBarHeight - 24;
            const availableWidth = containerRef.current?.offsetWidth ?? 600;
            setViewerHeight(availableHeight);
            setViewerWidth(availableWidth);
        };
        updateSize();
        window.addEventListener("resize", updateSize);
        return () => window.removeEventListener("resize", updateSize);
    }, []);

    // selección previa
    useEffect(() => {
        if (typeof window === "undefined") return;
        const saved = localStorage.getItem("selectedMaterialLink");
        if (saved) {
            const found = materials.find((m) => m.link === saved);
            if (found) {
                setSelected(found);
                return;
            }
        }
        setSelected(materials[0]);
    }, [materials]);

    // guardar selección actual
    useEffect(() => {
        if (typeof window !== "undefined" && selected?.link) {
            localStorage.setItem("selectedMaterialLink", selected.link);
        }
    }, [selected]);

    const handleSelectByName = (name: string) => {
        const mat = materials.find((m) => m.name === name);
        if (mat) {
            setIsLoading(true);
            setSelected(mat);
        }
    };

    if (!selected) {
        return (
            <div className="flex justify-center items-center text-muted-foreground h-screen">
                Cargando materiales...
            </div>
        );
    }

    console.log("📄 PDF link:", selected.link);

    return (
        <div className="flex flex-col h-screen overflow-hidden relative">
            {/* Barra superior */}
            <div
                ref={topBarRef}
                className="flex justify-end items-center mr-5 mb-2 mt-4"
            >
                <div className="flex items-center gap-2 bg-muted/40 dark:bg-muted/20 rounded px-3 py-2 shadow-sm">
                    <Button
                        asChild
                        variant="ghost"
                        className="text-base px-5 py-3 rounded"
                    >
                        <Link to="..">Volver</Link>
                    </Button>

                    <Select
                        onValueChange={(value) => handleSelectByName(value)}
                        value={selected.name}
                    >
                        <SelectTrigger className="w-[300px] rounded">
                            <SelectValue placeholder="Seleccionar material" />
                        </SelectTrigger>
                        <SelectContent>
                            {materials.map((mat, index) => (
                                <SelectItem key={index} value={mat.name}>
                                    {mat.name || `Archivo ${index + 1}`}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Contenedor PDF */}
            <div
                ref={containerRef}
                className="relative flex-1 flex flex-col items-center overflow-auto"
                style={{ height: viewerHeight }}
            >
                {isLoading && (
                    <div className="absolute inset-0 flex flex-col justify-center items-center bg-background/70 backdrop-blur-sm z-10">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-2" />
                        <span className="text-sm text-muted-foreground">
                            Cargando PDF...
                        </span>
                    </div>
                )}

                {/* Se monta solo en cliente */}
                <Suspense
                    fallback={
                        <div className="text-muted-foreground mt-8">
                            Cargando visor...
                        </div>
                    }
                >
                    {typeof window !== "undefined" && (
                        <PDFViewer
                            file={selected.link}
                            onLoadFinish={() => setIsLoading(false)}
                            width={viewerWidth}
                        />
                    )}
                </Suspense>
            </div>

            {/* Chatbot */}
            <div className="absolute bottom-4 right-4 z-[1000]">
                <ChatPage roadmapId={roadmapId} />
            </div>
        </div>
    );
}
