import { LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { fetchRoadmapMaterials } from "~/utils/roadmap.server";
import { RoadmapMaterial } from "~/utils/types.server";


export async function loader({ request, params }: LoaderFunctionArgs) {
    if (params.roadmapId) {
        const materials: RoadmapMaterial[] = await (
            await fetchRoadmapMaterials(request, params.roadmapId)
        ).json();
        if (materials.length > 0)
            return { materials };
        else throw { message: "El roadmap no tiene materiales cargados" };
    } else throw { message: "Este no es un roadmap existente" };

}

export default function Materials() {
    const { materials } = useLoaderData<{ materials: RoadmapMaterial[] }>();

    return (
        <iframe src={materials[0].link} width="100%" height="600px"></iframe>
    )
}
