import {
    Links,
    Meta,
    Outlet,
    Scripts,
    ScrollRestoration,
} from "@remix-run/react";
import type { LinksFunction } from "@remix-run/node";
import "./tailwind.css";
import { Toaster } from "sonner";

export const links: LinksFunction = () => [
    { rel: "preconnect", href: "https://fonts.googleapis.com" },
    {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
    },
    {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
    },
    { rel: "preconnect", href: "https://accounts.google.com" },
    { rel: "preconnect", href: "https://apis.google.com" },

];

export const meta = () => [{ name: "google-signin-client_id", content: import.meta.env.VITE_GOOGLE_CLIENT_ID }];

// 🔹 Script inline para aplicar el tema ANTES del primer render
function ThemeScript() {
    const code = `
    (function() {
      try {
        const stored = localStorage.getItem("theme");
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        const theme = stored || (prefersDark ? "dark" : "light");
        if (theme === "dark") {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
      } catch (_) {}
    })();
  `;
    return <script dangerouslySetInnerHTML={{ __html: code }} />;
}

export function Layout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <head>
                <meta charSet="utf-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <Meta />
                <Links />

            </head>
            <body className="relative">
                {children}

                {/* Toaster */}
                <Toaster
                    position="top-center"
                    richColors
                    closeButton
                    toastOptions={{
                        className:
                            "fixed left-1/2 transform -translate-x-1/2 top-6 z-[9999] max-w-md " +
                            "bg-white dark:bg-gray-900 text-black dark:text-white " +
                            "border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 shadow-md",
                    }}
                />

                <ScrollRestoration />
                <Scripts />
                <ThemeScript />
            </body>
        </html>
    );
}

export default function App() {
    return <Outlet />;
}
