import {Outlet, useLoaderData} from "@remix-run/react"
import type { RoadmapTableData } from "./home.courses.$courseId";
import {LoaderFunctionArgs} from "@remix-run/node";
import {fetchRoadmapData} from "~/utils/roadmap.server";
import { CardTitle } from "~/components/ui/card";


export default function Roadmap() {

    const { roadmapData } = useLoaderData<{ roadmapData: RoadmapTableData }>();

    return (
        <div className="@container/main ">
            <CardTitle>Roadmap: {roadmapData.name}</CardTitle>
            <Outlet />
        </div>
    )
}

export async function loader({ request, params }: LoaderFunctionArgs) {
    const res = await fetchRoadmapData(request, params.roadmapId);
    const response_data: RoadmapTableData = await res.json();
    if (!res.ok) throw { response_data, status: res.status };
    const roadmapData = response_data;
    return { roadmapData };
}


