import { ActionFunctionArgs } from "@remix-run/node";
import { logout } from "~/utils/auth.server";

export async function action({ request }: ActionFunctionArgs) {
  return new Response(null, {
    status: 302,
    headers: {
      "Location": "/",
      "Set-Cookie": "token=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax",
    }
  });
} 
