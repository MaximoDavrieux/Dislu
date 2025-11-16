import {ActionFunctionArgs} from "@remix-run/node";
import {redirect} from "@remix-run/node";

export async function action() {
    console.log("Loggin out");
    if (process.env.NODE_ENV == "production")
        return new Response(null, {
            status: 302,
            headers: {
                "Location": "/",
                "Set-Cookie": "access_token=; HttpOnly; Path=/; Domain=.adaptardislu.ddnsfree.com; Max-Age=0; SameSite=Lax",
            }
        });
    else
        return new Response(null, {
            status: 302,
            headers: {
                "Location": "/",
                "Set-Cookie": "access_token=; HttpOnly; Path=/;  Max-Age=0; SameSite=Lax",
            }
        });
}

export async function loader() {
    return logout();
}

function logout() {
    const cookie = process.env.NODE_ENV === "production"
        ? "access_token=; HttpOnly; Path=/; Domain=.adaptardislu.ddnsfree.com; Max-Age=0; SameSite=Lax"
        : "access_token=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax";

    return redirect("/", {
        headers: {
            "Set-Cookie": cookie,
        },
    });
}
