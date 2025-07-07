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
import GEOAnalysis from "@/pages/geo-analysis";
import AIVisibilityAnalysisPage from "@/pages/ai-visibility-analysis";
import EvaluationDashboard from "@/pages/evaluation-dashboard";
import HeatmapAnalysisPage from "@/pages/heatmap-analysis";
import RecommendationsPage from "@/pages/recommendations";
import PromptMonitoring from "@/pages/prompt-monitoring";
import CompetitiveAnalysis from "@/pages/competitive-analysis";
import Reports from "@/pages/reports";
import GEOAuditDashboard from "@/pages/geo-audit-dashboard";
import UnifiedAnalysisHub from "@/pages/unified-analysis-hub";
import WebsiteDetailPage from "@/components/website-detail/website-detail-page";
import AuthPage from "@/pages/auth-page";
import AccountPage from "@/pages/account-page";
import SubscriptionPage from "@/pages/subscription";
import LandingPage from "@/pages/landing-page";
import WebsiteIndexingPage from "@/pages/website-indexing";
import PreferencesPage from "@/pages/preferences";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { UserPreferencesProvider } from "@/hooks/use-user-preferences";
import { ProtectedRoute } from "./lib/protected-route";
import { useEffect } from "react";

// Theme detection and application
function ThemeHandler() {
  // Use CSS media query to determine system preference
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    // Check for saved theme preference or use system default
    const savedTheme = localStorage.getItem('geopt-theme');
    
    const applyTheme = (theme: string | null) => {
      if (theme === 'dark' || (theme === 'system' && mediaQuery.matches) || (!theme && mediaQuery.matches)) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    };
    
    // Apply theme immediately
    applyTheme(savedTheme);
    
    // Listen for system preference changes
    const handleChange = (e: MediaQueryListEvent) => {
      const currentTheme = localStorage.getItem('geopt-theme');
      if (currentTheme === 'system' || !currentTheme) {
        applyTheme('system');
      }
    };
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);
  
  return null;
}

function SessionTracker() {
  const { user } = useAuth();
  
  // Track active sessions
  useEffect(() => {
    if (user) {
      // Record session start time
      const sessionStart = Date.now();
      localStorage.setItem('geopt-session-start', sessionStart.toString());
      
      // Update last activity time
      const updateActivity = () => {
        localStorage.setItem('geopt-last-activity', Date.now().toString());
      };
      
      // Set initial activity time
      updateActivity();
      
      // Update on user interaction
      const events = ['mousedown', 'keydown', 'touchstart', 'scroll'];
      events.forEach(event => {
        window.addEventListener(event, updateActivity);
      });
      
      return () => {
        events.forEach(event => {
          window.removeEventListener(event, updateActivity);
        });
      };
    }
  }, [user]);
  
  return null;
}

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
      <ProtectedRoute path="/preferences" component={PreferencesPage} />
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
      <ProtectedRoute path="/geo-analysis" component={GEOAnalysis} />
      <ProtectedRoute path="/ai-visibility-analysis" component={AIVisibilityAnalysisPage} />
      <ProtectedRoute path="/evaluation-dashboard" component={EvaluationDashboard} />
      <ProtectedRoute path="/geo-audit" component={GEOAuditDashboard} />
      <ProtectedRoute path="/unified-analysis" component={UnifiedAnalysisHub} />
      <ProtectedRoute path="/heatmap-analysis" component={HeatmapAnalysisPage} />
      <Route path="/heatmap-analysis/:id">
        {(params) => <HeatmapAnalysisPage />}
      </Route>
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
        <UserPreferencesProvider>
          <TooltipProvider>
            <Toaster />
            <ThemeHandler />
            <SessionTracker />
            <Router />
          </TooltipProvider>
        </UserPreferencesProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
