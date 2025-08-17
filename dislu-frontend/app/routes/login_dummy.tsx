import { Form, redirect, useActionData, useNavigation } from "@remix-run/react"
import { dummy_authenticate } from "~/utils/auth.server";
import { useEffect } from "react";
import { ifLoggedIn } from "~/utils/commons.server";
import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";

export default function Login() {
  const data = useActionData<typeof action>();
  const navigation = useNavigation();
  console.log(data);


  return (
    <div>
      <h2> Login </h2>
      <Form method="post" >
        <label> Email:
          <input name="email" type="email" required />
        </label>
        <label> Password:
          <input name="password" type="password" required />
        </label>
        <button type="submit" disabled={navigation.state === "submitting"} className="bg-blue-500 text-white px-3 py-1 rounded">Login</button>
        {data?.error && (
          <div style={{ color: "red", marginBottom: "1rem" }}>
            {data.error}
          </div>
        )}
      </Form>
    </div >
  )
}

export async function loader({ request }: LoaderFunctionArgs) {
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

  if (!response.ok) return response
  const setCookie = response.headers.get("set-cookie");
  console.log(setCookie);
  return new Response(
    JSON.stringify({ message: "Logged in successful" }),
    {
      status: 302,
      headers: {
        location: '/home',
        "Content-Type": "application/json",
        ...(setCookie ? { "Set-Cookie": setCookie } : {})
      },
    }
  );
}
