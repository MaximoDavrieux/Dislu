"use client"

import * as React from "react"
import {
    ColumnDef,
} from "@tanstack/react-table"
import { ArrowUpDown, ChevronDown, MoreHorizontal } from "lucide-react"
import { GenericTable } from "~/components/table-componen"
import { Button } from "app/components/ui/button"

import { LoaderFunctionArgs } from "@remix-run/node"
import { fetchInstitutionUsers } from "~/utils/institution.server"
import { useLoaderData } from "@remix-run/react"
import type { loader as parentLoader } from "./home.institution.admin.tsx"
import { ErrorScreen } from "~/components/error-screen.js"
import { useRouteError } from "@remix-run/react"
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar.js"



export type User = {
    id: string
    name: string
    surname: string
    email: string
    profile_picture: string
}

export const columns: ColumnDef<User>[] = [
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
        accessorKey: "email",
        header: ({ column }) => {
            return (

                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Email
                    <ArrowUpDown />
                </Button>
            )
        },
        cell: ({ row }) => <div className="flex lowercase  items-center ">

            <Avatar className="relative max-w-sm">
                <AvatarImage src={row.original.profile_picture} alt="@shadcn" />
                <AvatarFallback>CN</AvatarFallback>
            </Avatar>

            {row.getValue("email")}
        </div>,
    },
    {
        accessorKey: "name",
        header: "Nombre",
        cell: ({ row }) => (
            <div className="capitalize">{row.getValue("name")}</div>
        ),
    },
    {
        accessorKey: "surname",
        header: "Apellido",
        cell: ({ row }) => (
            <div className="capitalize">{row.getValue("surname")}</div>
        ),
    },

    {
        accessorKey: "Rol",
        header: "Rol",
        cell: ({ row }) => <div className="lowercase">{row.getValue("rol")}</div>,
    },
    {
        accessorKey: "Detail",
        header: ({ column }) => {
            return (
                <p className="flex items-center justify-center">
                    Ver detalles
                </p>
            )
        },
        cell: ({ row }) => <div className="flex items-center justify-center " >
            <Button>...</Button>
        </div>,
    },
    {
        accessorKey: "Ban",
        header: "Ban",
        cell: ({ row }) => <div className="lowercase">{row.getValue("banned")}</div>,

    },

]

export async function loader({ request }: LoaderFunctionArgs,

) {
    //const { institution_data } = await parent();
    const res = await fetchInstitutionUsers(request);

    if (!res.ok) throw { res, status: res.status };
    const institution_users: User[] = await res.json();
    return { institution_users };

}
export default function UserDataTable() {
    const { institution_users } = useLoaderData<{ institution_users: User[] }>();
    console.log(institution_users);
    return (
        <div>
            <GenericTable
                data={institution_users}
                columns={columns}
                searchColumn="email"
                searchPlaceholder="Buscar por email..."
                defaultHiddenColumns={["Ban"]}
            />
        </div>
    )
}

export function ErrorBoundary() {
    const caught = useRouteError();
    return (
        <ErrorScreen caught={caught} />
    );
}
