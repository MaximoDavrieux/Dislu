import { Form } from "@remix-run/react"
import { dummy_authenticate } from "~/utils/fetchUser.server";
import { login } from "~/utils/auth.server";
import { ActionFunctionArgs } from "@remix-run/node";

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


export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const email = formData.get("email");
  const password = formData.get("password");

  if (typeof email !== "string" || typeof password !== "string") {
    return new Response("Invalid form", { status: 400 });
  }
  const response = await dummy_authenticate(email, password);

  if (!response.ok) return new Response("Invalid login", { status: 401 });
  const json = await response.json();
  console.log(json);
  console.log(!json.userid || typeof json.userid !== "string");
  if (!json.userid) {
    return new Response("Login failed: missing user ID", { status: 500 });
  }
  else return login(request, json.userid)
}
