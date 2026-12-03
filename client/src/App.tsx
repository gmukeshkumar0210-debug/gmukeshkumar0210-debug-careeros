import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AppShell } from "./components/AppShell";
import { ProfileProvider } from "./lib/profile";
import Welcome from "./pages/Welcome";
import Discover from "./pages/Discover";
import Roadmap from "./pages/Roadmap";
import Week from "./pages/Week";
import Agent from "./pages/Agent";
import About from "./pages/About";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Welcome} />
      <Route path="/discover" component={Discover} />
      <Route path="/roadmap" component={Roadmap} />
      <Route path="/week" component={Week} />
      <Route path="/agent" component={Agent} />
      <Route path="/about" component={About} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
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
