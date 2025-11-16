import {
    Links,
    Meta,
    Outlet,
    Scripts,
    ScrollRestoration,
    useNavigation,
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
    const navigation = useNavigation();
    const [showProgress, setShowProgress] = useState(false);

    // Mostrar indicador solo si la navegación tarda más de 200ms
    useEffect(() => {
        if (navigation.state === "loading" || navigation.state === "submitting") {
            const timer = setTimeout(() => setShowProgress(true), 200);
            return () => clearTimeout(timer);
        } else {
            setShowProgress(false);
        }
    }, [navigation.state]);

    return (
        <>
            {/* Barra de progreso en la parte superior */}
            {showProgress && (
                <div 
                    className="fixed top-0 left-0 right-0 z-[9999] h-1 bg-primary animate-pulse"
                    style={{
                        animation: "progressBar 1s ease-in-out infinite",
                    }}
                />
            )}
            <Outlet />
            <style dangerouslySetInnerHTML={{
                __html: `
                    @keyframes progressBar {
                        0% { width: 0%; margin-left: 0%; }
                        50% { width: 50%; margin-left: 25%; }
                        100% { width: 0%; margin-left: 100%; }
                    }
                `
            }} />
        </>
    );
}
