import { ActionFunctionArgs } from "@remix-run/node";

export async function action() {
  console.log("Loggin out");
  return new Response(null, {
    status: 302,
    headers: {
      "Location": "/",
      "Set-Cookie": "access_token=; HttpOnly; Path=/; Domain=.adaptardislu.ddnsfree.com; Max-Age=0; SameSite=Lax",
    }
  });
} 
