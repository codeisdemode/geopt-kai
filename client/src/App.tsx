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
import AuthPage from "@/pages/auth-page";
import SubscriptionPage from "@/pages/subscription";
import { AuthProvider } from "@/hooks/use-auth";
import { ProtectedRoute } from "./lib/protected-route";

function Router() {
  return (
    <Switch>
      {/* Auth routes */}
      <Route path="/auth" component={AuthPage} />
      
      {/* Protected routes */}
      <ProtectedRoute path="/" component={Dashboard} />
      <ProtectedRoute path="/websites" component={Websites} />
      <Route path="/websites/:id">
        {(params) => <WebsiteDetailPage params={params} />}
      </Route>
      <ProtectedRoute path="/simulator" component={Simulator} />
      <ProtectedRoute path="/schema-analysis" component={SchemaAnalysis} />
      <ProtectedRoute path="/eeat-analysis" component={EeatAnalysis} />
      <ProtectedRoute path="/recommendations" component={RecommendationsPage} />
      <ProtectedRoute path="/prompt-monitoring" component={PromptMonitoring} />
      <ProtectedRoute path="/competitive-analysis" component={CompetitiveAnalysis} />
      <ProtectedRoute path="/reports" component={Reports} />
      <ProtectedRoute path="/subscription" component={SubscriptionPage} />
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
