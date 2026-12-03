import { Button } from "@/components/ui/button";
import { Compass, Home } from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "wouter";

// Hosting answers this path with HTTP 404 while still serving the app.
const NOT_FOUND_PATH = "/404";

// Render for unknown routes and for items the server confirmed missing (e.g. `/page/:id`).
// The redirect is irreversible: never render while loading, on other errors, or before auth resolves.
export default function NotFound() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);

    // Full-page navigation: a client-side route change sends no request, so no 404 status.
    if (window.location.pathname.replace(/\/$/, "") !== NOT_FOUND_PATH) {
      window.location.replace(NOT_FOUND_PATH);
    }

    return () => robots.remove();
  }, []);

  const handleGoHome = () => {
    setLocation("/");
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center px-4">
      <div className="glass-card w-full max-w-lg p-8 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl border border-white/10 bg-white/5">
          <Compass className="h-7 w-7 text-violet-300" />
        </span>
        <h1 className="mt-5 font-display text-4xl font-extrabold text-gradient">404</h1>
        <h2 className="mt-2 font-display text-xl font-semibold">This page took a wrong turn</h2>
        <p className="mt-3 leading-relaxed text-soft">
          The page you are looking for doesn't exist or has moved. Your journey is still saved.
        </p>

          <div
            id="not-found-button-group"
            className="mt-6 flex flex-col justify-center gap-3 sm:flex-row"
          >
            <Button
              onClick={handleGoHome}
              className="btn-primary !px-6 !py-2.5"
            >
              <Home className="mr-2 h-4 w-4" />
              Go Home
            </Button>
          </div>
      </div>
    </div>
  );
}
