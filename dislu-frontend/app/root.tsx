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
import { useEffect, useState } from "react";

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
];

function ClientOnlyToaster() {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    if (!mounted) return null;

    return (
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
    );
}

export function Layout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className="dark">
            <head>
                <meta charSet="utf-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <Meta />
                <Links />
            </head>
            <body className="relative dark:text-text-dark dark:bg-black">
                {children}

                <ClientOnlyToaster />

                <ScrollRestoration />
                <Scripts />
            </body>
        </html>
    );
}

export default function App() {
    return <Outlet />;
}
