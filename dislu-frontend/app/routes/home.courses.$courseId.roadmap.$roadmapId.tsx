import {Outlet, useLoaderData} from "@remix-run/react"
import type { RoadmapTableData, Handle } from "./home.courses.$courseId";
import {LoaderFunctionArgs} from "@remix-run/node";
import {fetchRoadmapData} from "~/utils/roadmap.server";
import { CardTitle } from "~/components/ui/card";


export const handle: Handle = {
    breadcrumb: ({ data }) => {
        const { roadmapData } = data as any;
        return roadmapData.name;
    },
};

export default function Roadmap() {

    const { roadmapData } = useLoaderData<{ roadmapData: RoadmapTableData }>();

    return (
        <div className="@container/main flex flex-1 flex-col h-full">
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


