import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { lazy, Suspense } from "react";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AppShell } from "./components/AppShell";
import { ProfileProvider } from "./lib/profile";
import { PageSkeleton } from "./components/DashboardLayoutSkeleton";

// Route-level code splitting keeps the first paint small; each pillar loads on
// demand behind a skeleton shaped like the app shell.
const Welcome = lazy(() => import("./pages/Welcome"));
const Discover = lazy(() => import("./pages/Discover"));
const Roadmap = lazy(() => import("./pages/Roadmap"));
const Week = lazy(() => import("./pages/Week"));
const Agent = lazy(() => import("./pages/Agent"));
const ProfilePage = lazy(() => import("./pages/Profile"));
const About = lazy(() => import("./pages/About"));
const NotFound = lazy(() => import("./pages/NotFound"));

function Router() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Switch>
        <Route path="/" component={Welcome} />
        <Route path="/discover" component={Discover} />
        <Route path="/roadmap" component={Roadmap} />
        <Route path="/week" component={Week} />
        <Route path="/agent" component={Agent} />
        <Route path="/profile" component={ProfilePage} />
        <Route path="/about" component={About} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark" switchable>
        <ProfileProvider>
          <TooltipProvider>
            <Toaster position="top-center" theme="dark" />
            <AppShell>
              <Router />
            </AppShell>
          </TooltipProvider>
        </ProfileProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
