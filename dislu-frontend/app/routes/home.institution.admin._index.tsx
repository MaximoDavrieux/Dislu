import { DataTable } from "~/components/data-table"
export default function InsitutionInfo() {

    return (
        <div>
            Aca iria info general del panel
            <DataTable data={
                [{
                    "id": 1,
                    "header": "Cover page",
                    "type": "Cover page",
                    "status": "In Process",
                    "target": "18",
                    "limit": "5",
                    "reviewer": "Eddie Lake"
                },]
            } />
        </div>
    )
}
