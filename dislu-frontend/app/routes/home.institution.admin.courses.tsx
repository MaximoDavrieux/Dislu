import { fetchInstitutionCourses } from "~/utils/institution.server";
import { LoaderFunctionArgs } from "@remix-run/node";
import { Course } from "~/utils/types.server";
import { ErrorScreen } from "~/components/error-screen";
import { Outlet, useLoaderData, useRouteError } from "@remix-run/react";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "~/components/ui/button";
import { ArrowUpDown } from "lucide-react";
import { GenericTable } from "~/components/table-componen";
import { Link } from "@remix-run/react";
import { useLocation } from "@remix-run/react";


export const columns: ColumnDef<Course>[] = [
    /*{
        id: "select",
        header: ({ table }) => (
            <Checkbox
                checked={
                    table.getIsAllPageRowsSelected() ||
                    (table.getIsSomePageRowsSelected() && "indeterminate")
                }
                onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                aria-label="Select all"
            />
        ),
        cell: ({ row }) => (
            <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(value) => row.toggleSelected(!!value)}
                aria-label="Select row"
            />
        ),
        enableSorting: false,
        enableHiding: false,
    },*/
    {
        accessorKey: "id",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Codigo
                    <ArrowUpDown />
                </Button>
            )
        },
        cell: ({ row }) => <div className="lowercase">{row.getValue("id")}</div>,
    },
    {
        accessorKey: "name",
        header: "Nombre",
        cell: ({ row }) => (
            <div className="capitalize">{row.getValue("name")}</div>
        ),
    },
    {
        accessorKey: "description",
        header: "Descripcion",
        cell: ({ row }) => (
            <div className="capitalize">{row.getValue("description")}</div>
        ),
    },

    {
        accessorKey: "action",
        header: ({ column }) => {
            return (
                <p className="flex items-center justify-center">
                    Agregar profesor/alumnos
                </p>
            )
        },
        cell: ({ row }) => <div className="flex items-center justify-center " >
            <Button asChild className="rounded">
                <Link to={`./${row.getValue("id")}`}>
                    +
                </Link>
            </Button>
        </div>,
    },


]
export async function loader({ request }: LoaderFunctionArgs,

) {
    //const { institution_data } = await parent();
    const res = await fetchInstitutionCourses(request);

    if (!res.ok) throw { res, status: res.status };
    const institution_courses: Course[] = await res.json();
    console.log(institution_courses);
    return { institution_courses };

}

export default function InstitutionCourses() {
    const { institution_courses } = useLoaderData<{ institution_courses: Course[] }>();
    const location = useLocation();
    console.log(institution_courses);
    const isCreate = location.pathname.includes("/courses/create");
    if (isCreate) return <Outlet />
    return (
        <div>
            <Button asChild className="className={`w-full rounded px-6 py-3 text-base inline-flex items-center justify-center gap-3 min-w-[180px] transition-all"
            >
                <Link to="./create">
                    Crear nuevo curso +
                </Link>
            </Button>
            <GenericTable
                data={institution_courses}
                columns={columns}
                searchColumn="name"
                searchPlaceholder="Buscar por nombre..."
                defaultHiddenColumns={[]}
            />

            <Outlet />
        </div>
    )
}

export function ErrorBoundary() {
    const caught = useRouteError();
    return (
        <ErrorScreen caught={caught} />
    );
}
