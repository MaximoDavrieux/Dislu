import { LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { fetchRoadmapMaterials } from "~/utils/roadmap.server";
import { RoadmapMaterial } from "~/utils/types.server";
import { useEffect, useRef, useState } from "react";
import {
    Select,
    SelectTrigger,
    SelectContent,
    SelectItem,
    SelectValue,
} from "~/components/ui/select";
import {BookOpen, Loader2} from "lucide-react";
import ChatPage from "~/components/chatbot";
import {Handle} from "~/routes/home.courses.$courseId";
import { fixUtf8Encoding } from "~/lib/utils";

// ------------------------------------------------
// --- NUEVO: CONFIGURACIÓN DEL BREADCRUMB (HANDLE) ---
// ------------------------------------------------
export const handle: Handle = {
    // Título estático para esta ruta
    breadcrumb: 'Materiales',
};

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
    const [iframeHeight, setIframeHeight] = useState("600px");
    const topBarRef = useRef<HTMLDivElement>(null);
    const appHeaderRef = useRef<HTMLDivElement>(null);

    // altura dinámica del iframe en base al alto real de la barra superior
    useEffect(() => {
        const updateHeight = () => {
            const topBarHeight = topBarRef.current?.offsetHeight ?? 0;
            const available = window.innerHeight - topBarHeight - 24; // margen inferior pequeño
            setIframeHeight(`${available}px`);
        };
        updateHeight();
        window.addEventListener("resize", updateHeight);
        return () => window.removeEventListener("resize", updateHeight);
    }, []);

    // Cargar selección previa desde localStorage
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

    const handleLoad = () => setIsLoading(false);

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

    return (
        <div className="flex flex-col h-screen overflow-hidden relative">
            {/* Barra superior */}
            <header
                ref={appHeaderRef}
                className="flex items-center justify-center p-3 border-b bg-card shadow-md z-30 flex-shrink-0"
            >
                {/* Control Unificado: Icono, Título y Selector */}
                <div className="flex items-center gap-4 max-w-lg w-full">
                    <BookOpen className="w-5 h-5 text-primary flex-shrink-0" />

                    {/* Selector integrado como Título */}
                    <Select
                        onValueChange={(value) => handleSelectByName(value)}
                        value={selected.name}
                    >
                        {/* TRIGGER CORREGIDO: Usa flex-1 y text-left para evitar solapamiento y corte prematuro */}
                        <SelectTrigger className="w-auto h-9 border-none p-0 text-lg font-semibold shadow-none focus:ring-0 flex-1 text-left gap-2">
                            <SelectValue placeholder="Seleccionar material">
                                {/* SPAN CORREGIDO: Elimina restricciones de ancho innecesarias */}
                                <span className="truncate block">
                                    {fixUtf8Encoding(selected.name)}
                                </span>
                            </SelectValue>
                        </SelectTrigger>

                        {/* CONTENT: Dropdown Mejorado */}
                        <SelectContent
                            className="bg-popover border-input rounded-xl shadow-2xl p-0 max-h-[40vh]"
                        >
                            {materials.map((mat, index) => (
                                <SelectItem
                                    key={index}
                                    value={mat.name}
                                    className="text-base py-2 px-4 hover:bg-primary/10 data-[state=checked]:bg-primary/20 data-[state=checked]:text-foreground rounded-none"
                                >
                                    {fixUtf8Encoding(mat.name) || `Archivo ${index + 1}`}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </header>

            {/* Contenedor del visor */}
            <div className="relative flex-1 flex justify-center items-start overflow-hidden">
                {isLoading && (
                    <div className="absolute inset-0 flex flex-col justify-center items-center bg-background/70 backdrop-blur-sm z-10">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-2" />
                        <span className="text-sm text-muted-foreground">
                            Cargando PDF...
                        </span>
                    </div>
                )}
                <iframe
                    key={selected.link}
                    src={selected.link}
                    title={fixUtf8Encoding(selected.name)}
                    width="100%"
                    height={iframeHeight}
                    className="border border-input bg-background rounded shadow-sm"
                    onLoad={handleLoad}
                ></iframe>
            </div>

            {/* chatbot */}
            <div className="absolute bottom-4 right-4 z-[1000]">
                <ChatPage roadmapId={roadmapId} />
            </div>
        </div>
    );
}
