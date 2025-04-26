import { Switch, Route, Redirect } from "wouter";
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
import AccountPage from "@/pages/account-page";
import SubscriptionPage from "@/pages/subscription";
import LandingPage from "@/pages/landing-page";
import WebsiteIndexingPage from "@/pages/website-indexing";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { ProtectedRoute } from "./lib/protected-route";

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/" component={LandingPage} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/subscription" component={SubscriptionPage} />
      
      {/* Protected routes */}
      <ProtectedRoute path="/dashboard" component={Dashboard} />
      <ProtectedRoute path="/account" component={AccountPage} />
      <Route path="/profile">
        {() => <Redirect to="/account" />}
      </Route>
      <Route path="/settings">
        {() => <Redirect to="/account" />}
      </Route>
      <ProtectedRoute path="/websites" component={Websites} />
      <Route path="/websites/:id">
        {(params) => <WebsiteDetailPage params={params} />}
      </Route>
      <ProtectedRoute path="/website-indexing" component={WebsiteIndexingPage} />
      <ProtectedRoute path="/simulator" component={Simulator} />
      <ProtectedRoute path="/schema-analysis" component={SchemaAnalysis} />
      <ProtectedRoute path="/eeat-analysis" component={EeatAnalysis} />
      <ProtectedRoute path="/recommendations" component={RecommendationsPage} />
      <ProtectedRoute path="/prompt-monitoring" component={PromptMonitoring} />
      <ProtectedRoute path="/competitive-analysis" component={CompetitiveAnalysis} />
      <ProtectedRoute path="/reports" component={Reports} />
      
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
