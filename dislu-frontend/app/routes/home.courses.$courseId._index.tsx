import { useLoaderData, useRouteLoaderData } from "@remix-run/react";
import { Form, Link, Outlet } from "@remix-run/react";
import { loader } from "./home.courses.$courseId";
import { CourseData } from "./home.courses.$courseId";
import { Section } from "./home.courses.$courseId";
import { CardData } from "~/components/section-cards";


export default function courseIndex() {

    const data = useRouteLoaderData<{ courseData: CourseData }>("routes/home.courses.$courseId");
    if (!data) return null; // in case route didn't load yet
    const { courseData } = data;
    //NOTE: Aca van los roadmaps
    return (
        <div className="@container/main ">
            <Link to='./roadmap/create' className="bg-green-800 text-white" > Crear nuevo roadmap + </Link>
        </div>

    )
}

function convertSectionToCard(sections: Section[]) {
    const cards: CardData[] = sections.map((item) => ({
        title: item.title,
        description: item.description,
        value: "",
        footerTitle: item.file_name,
        footerSubtitle: "",
        action: <a href={`/home/courses/sections/${item.id}`}>Detalles</a>
        ,
    }))
    return cards;
}
