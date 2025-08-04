import { Form, redirect } from "@remix-run/react"
import { dummy_authenticate, ifLoggedIn } from "~/utils/fetchUser.server";
import { getUserFromSession, login } from "~/utils/auth.server";
import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";

export default function Login() {
  return (
    <div>
      <h2> Login </h2>
      <Form method="post">
        <input name="email" type="email" />
        <input name="password" type="password" />
        <button type="submit">Login</button>
      </Form>
    </div>
  )
}

export async function loader({ request }: LoaderFunctionArgs) {
  //const user_id = await getUserFromSession(request);
  //if (user_id) { return redirect("/home") }
  //else { return null }
  const result = await ifLoggedIn(request, async () => redirect("/home"));
  return result?.response ?? null;



}

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const email = formData.get("email");
  const password = formData.get("password");

  if (typeof email !== "string" || typeof password !== "string") {
    return new Response("Invalid form", { status: 400 });
  }
  const response = await dummy_authenticate(email, password);

  if (!response.ok) return new Response("Invalid login", { status: 401 });

  const setCookie = response.headers.get("set-cookie");
  return new Response(
    JSON.stringify({ message: "Logged in successful" }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...(setCookie ? { "Set-Cookie": setCookie } : {})
      },
    }
  );
  /*
  const json = await response.json();
  console.log(json);
  console.log(!json.userid || typeof json.userid !== "string");
  if (!json.userid) {
    return new Response("Login failed: missing user ID", { status: 500 });
  }
  else return login(request, json.userid)*/
}
