import { ActionFunctionArgs } from "@remix-run/node";

export async function action() {
  return new Response(null, {
    status: 302,
    headers: {
      "Location": "/",
      "Set-Cookie": "access_token=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax",
    }
  });
} 
