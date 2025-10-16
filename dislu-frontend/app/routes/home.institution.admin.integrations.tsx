"use client"

import * as React from "react"
import {
    ColumnDef,
} from "@tanstack/react-table"
import {ArrowUpDown, ChevronDown, MoreHorizontal} from "lucide-react"
import {GenericTable} from "~/components/table-componen"
import {Button} from "app/components/ui/button"

import {LoaderFunctionArgs} from "@remix-run/node"
import {fetchInstitutionUsers} from "~/utils/institution.server"
import {Link, useLoaderData} from "@remix-run/react"
import type {loader as parentLoader} from "./home.institution.admin.tsx"
import {ErrorScreen} from "~/components/error-screen.js"
import {useRouteError} from "@remix-run/react"
import {Avatar, AvatarFallback, AvatarImage} from "~/components/ui/avatar.js"


export type User = {
    id: string
    name: string
    surname: string
    email: string
}


export async function loader({request}: LoaderFunctionArgs,
) {
    //const { institution_data } = await parent();
    const res = await fetchInstitutionUsers(request);

    if (!res.ok) throw {res, status: res.status};
    const institution_users: User[] = await res.json();
    return {institution_users};

}

export default function UserDataTable() {
    const {institution_users} = useLoaderData<{ institution_users: User[] }>();
    console.log(institution_users);
    return (
        <div>
            {/*TODO: esconder/mostrar links dependiendo de si la institucion tiene contratado AdaptarIA*/}
            <div>
                <Link to={`#`}>
                    Conectar AdaptarIA
                </Link>
            </div>
            <div>
                <Link to={`#`}>
                    Desconectar AdaptarIA
                </Link>
            </div>
            <div>
                <Link to={`#`}>
                    Contratar AdaptarIA
                </Link>
            </div>
        </div>
    )
}

export function ErrorBoundary() {
    const caught = useRouteError();
    return (
        <ErrorScreen caught={caught}/>
    );
}
