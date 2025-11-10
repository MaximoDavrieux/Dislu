import { LoaderFunctionArgs, json } from "@remix-run/node";
import { fetchInstitutionUsers } from "~/utils/institution.server";

export async function loader({ request }: LoaderFunctionArgs) {
    const res = await fetchInstitutionUsers(request);
    
    if (!res.ok) {
        return json({ error: "Failed to fetch institution users" }, { status: res.status });
    }
    
    const users = await res.json();
    return json(users);
}

