import { DataTable } from "~/components/data-table"
import { SectionCards } from "~/components/section-cards"
import { Card, CardHeader, CardContent, CardTitle } from "~/components/ui/card"

export default function InsitutionInfo() {

    return (
        <div className="flex items-center justify-center">
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle>Cantidad de alumnos</CardTitle>
                </CardHeader>
                <CardContent>
                    <h1 className="text-2xl font-bold">200</h1>
                </CardContent>
            </Card>
        </div>
    )
}
