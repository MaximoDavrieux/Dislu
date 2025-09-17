import { SubjectData } from "./home.courses.$courseId";
import { SectionCards } from "~/components/section-cards";
import { Link } from "@remix-run/react";
import { CardData } from "~/components/section-cards";
export default function Roadmap() {
    const dummy_subject: SubjectData[] = [{
        id: "1",
        name: "dummy",
        description: "Dummy",
        progress: 54,

    }];


    const cardsData = convertRoadmapToCard(dummy_subject);

    return (
        <div className="@container/main ">
            <div className="flex justify-end">
                <Link to=".." className="text-blue-600 hover:underline">
                    Volver
                </Link>
            </div>

            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">

                <SectionCards cards={cardsData} />
            </div>

            <Link to="./chatbot"> Chatbot </Link>
        </div>
    )
}

function convertRoadmapToCard(sections: SubjectData[]) {
    const cards: CardData[] = sections.map((item) => ({
        title: item.name,
        description: item.description,
        value: "",
        footerTitle: item.progress.toString(),
        footerSubtitle: "",
        action: <Link to={`./exam/${item.id}`}> Realizar examen </Link>
        ,
    }))
    return cards;
}
