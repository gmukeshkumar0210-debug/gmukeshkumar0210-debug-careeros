import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { BottomNav } from "./components/BottomNav";
import { ProfileProvider } from "./lib/profile";
import Discover from "./pages/Discover";
import Roadmap from "./pages/Roadmap";
import Opportunities from "./pages/Opportunities";
import Agent from "./pages/Agent";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Discover} />
      <Route path="/roadmap" component={Roadmap} />
      <Route path="/opportunities" component={Opportunities} />
      <Route path="/agent" component={Agent} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <ProfileProvider>
          <TooltipProvider>
            <Toaster position="top-center" />
            <div className="relative min-h-screen">
              <div className="starfield" aria-hidden="true" />
              <main className="relative z-10">
                <Router />
              </main>
              <BottomNav />
            </div>
          </TooltipProvider>
        </ProfileProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
