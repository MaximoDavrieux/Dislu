import { ActionFunctionArgs } from "@remix-run/node";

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
