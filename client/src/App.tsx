import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Websites from "@/pages/websites";
import Simulator from "@/pages/simulator";
import SchemaAnalysis from "@/pages/schema-analysis";
import EeatAnalysis from "@/pages/eeat-analysis";
import RecommendationsPage from "@/pages/recommendations";
import PromptMonitoring from "@/pages/prompt-monitoring";
import CompetitiveAnalysis from "@/pages/competitive-analysis";
import Reports from "@/pages/reports";
import WebsiteDetailPage from "@/components/website-detail/website-detail-page";

function Router() {
  return (
    <Switch>
      {/* Main routes */}
      <Route path="/" component={Dashboard} />
      <Route path="/websites" component={Websites} />
      <Route path="/websites/:id" component={WebsiteDetailPage} />
      <Route path="/simulator" component={Simulator} />
      <Route path="/schema-analysis" component={SchemaAnalysis} />
      <Route path="/eeat-analysis" component={EeatAnalysis} />
      <Route path="/recommendations" component={RecommendationsPage} />
      <Route path="/prompt-monitoring" component={PromptMonitoring} />
      <Route path="/competitive-analysis" component={CompetitiveAnalysis} />
      <Route path="/reports" component={Reports} />
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
