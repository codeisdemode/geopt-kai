import { useAuth } from "@/hooks/use-auth";
import { 
  useUserPreferences, 
  useTheme, 
  ThemePreference, 
  LayoutPreference, 
  DashboardLayout
} from "@/hooks/use-user-preferences";
import { LanguageCode } from "@/components/i18n/language-selector";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { AlertCircle, Check, MonitorSmartphone, Moon, Sun, Settings, Bell, Layout, Languages } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Helmet } from "react-helmet";
import { Slider } from "@/components/ui/slider";

export default function PreferencesPage() {
  const { user } = useAuth();
  const { 
    preferences, 
    updatePreferences, 
    updateNotificationSettings,
    resetPreferences 
  } = useUserPreferences();
  const [theme, setTheme] = useTheme();
  const { toast } = useToast();

  const handleThemeChange = (value: ThemePreference) => {
    setTheme(value);
    toast({
      title: "Theme Updated",
      description: `Theme preference set to ${value}.`,
    });
  };

  const handleLayoutChange = (value: LayoutPreference) => {
    updatePreferences({ layout: value });
    toast({
      title: "Layout Updated",
      description: `Layout preference set to ${value}.`,
    });
  };

  const handleDashboardLayoutChange = (value: DashboardLayout) => {
    updatePreferences({ dashboardLayout: value });
    toast({
      title: "Dashboard Layout Updated",
      description: `Dashboard layout preference set to ${value}.`,
    });
  };

  const handleLanguageChange = (value: LanguageCode) => {
    updatePreferences({ language: value });
    toast({
      title: "Language Updated",
      description: `Language preference set to ${value}.`,
    });
  };

  const handleResetPreferences = () => {
    resetPreferences();
    toast({
      title: "Preferences Reset",
      description: "All preferences have been reset to default values.",
    });
  };
  
  // Create a simple language name mapping
  const languageNames: Record<LanguageCode, string> = {
    en: "English",
    fr: "French",
    es: "Spanish",
    de: "German",
    it: "Italian",
    ja: "Japanese",
    zh: "Chinese",
    ko: "Korean",
    pt: "Portuguese",
    ru: "Russian",
    nl: "Dutch"
  };

  return (
    <>
      <Helmet>
        <title>Preferences - Geopt</title>
      </Helmet>

      <div className="container py-10">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Preferences</h1>
            <p className="text-muted-foreground">
              Customize your Geopt experience. All preferences are saved automatically.
            </p>
          </div>
          <Button variant="outline" onClick={handleResetPreferences}>
            Reset to Defaults
          </Button>
        </div>

        <Tabs defaultValue="appearance">
          <TabsList className="mb-8">
            <TabsTrigger value="appearance">
              <MonitorSmartphone className="h-4 w-4 mr-2" />
              Appearance
            </TabsTrigger>
            <TabsTrigger value="notifications">
              <Bell className="h-4 w-4 mr-2" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="layout">
              <Layout className="h-4 w-4 mr-2" />
              Layout & Display
            </TabsTrigger>
            <TabsTrigger value="language">
              <Languages className="h-4 w-4 mr-2" />
              Language
            </TabsTrigger>
            <TabsTrigger value="prompt-templates">
              <Settings className="h-4 w-4 mr-2" />
              Prompt Templates
            </TabsTrigger>
          </TabsList>

          <TabsContent value="appearance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Theme Settings</CardTitle>
                <CardDescription>
                  Choose how Geopt looks to you. Set the theme to match your preference.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <Button 
                    variant={theme === "light" ? "default" : "outline"} 
                    className="flex flex-col items-center justify-center gap-2 h-24"
                    onClick={() => handleThemeChange("light")}
                  >
                    <Sun className="h-8 w-8" />
                    <span>Light</span>
                    {theme === "light" && <Check className="h-4 w-4 absolute top-2 right-2" />}
                  </Button>
                  
                  <Button 
                    variant={theme === "dark" ? "default" : "outline"} 
                    className="flex flex-col items-center justify-center gap-2 h-24"
                    onClick={() => handleThemeChange("dark")}
                  >
                    <Moon className="h-8 w-8" />
                    <span>Dark</span>
                    {theme === "dark" && <Check className="h-4 w-4 absolute top-2 right-2" />}
                  </Button>
                  
                  <Button 
                    variant={theme === "system" ? "default" : "outline"} 
                    className="flex flex-col items-center justify-center gap-2 h-24"
                    onClick={() => handleThemeChange("system")}
                  >
                    <MonitorSmartphone className="h-8 w-8" />
                    <span>System</span>
                    {theme === "system" && <Check className="h-4 w-4 absolute top-2 right-2" />}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Notification Preferences</CardTitle>
                <CardDescription>
                  Manage how and when you receive notifications from Geopt.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="email-notifications" className="text-base">Email Notifications</Label>
                      <p className="text-sm text-muted-foreground">Receive important updates via email</p>
                    </div>
                    <Switch 
                      id="email-notifications" 
                      checked={preferences.notifications.email}
                      onCheckedChange={(checked) => updateNotificationSettings({ email: checked })}
                    />
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="push-notifications" className="text-base">Push Notifications</Label>
                      <p className="text-sm text-muted-foreground">Receive notifications in your browser</p>
                    </div>
                    <Switch 
                      id="push-notifications" 
                      checked={preferences.notifications.push}
                      onCheckedChange={(checked) => updateNotificationSettings({ push: checked })}
                    />
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="in-app-notifications" className="text-base">In-App Notifications</Label>
                      <p className="text-sm text-muted-foreground">Show notifications within the application</p>
                    </div>
                    <Switch 
                      id="in-app-notifications" 
                      checked={preferences.notifications.inApp}
                      onCheckedChange={(checked) => updateNotificationSettings({ inApp: checked })}
                    />
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="weekly-report" className="text-base">Weekly Report</Label>
                      <p className="text-sm text-muted-foreground">Receive a weekly summary of your activity</p>
                    </div>
                    <Switch 
                      id="weekly-report" 
                      checked={preferences.notifications.weeklyReport}
                      onCheckedChange={(checked) => updateNotificationSettings({ weeklyReport: checked })}
                    />
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="critical-alerts" className="text-base">Critical Alerts</Label>
                      <p className="text-sm text-muted-foreground">Get notified about urgent issues</p>
                    </div>
                    <Switch 
                      id="critical-alerts" 
                      checked={preferences.notifications.criticalAlerts}
                      onCheckedChange={(checked) => updateNotificationSettings({ criticalAlerts: checked })}
                    />
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="product-updates" className="text-base">Product Updates</Label>
                      <p className="text-sm text-muted-foreground">Stay informed about new features and improvements</p>
                    </div>
                    <Switch 
                      id="product-updates" 
                      checked={preferences.notifications.productUpdates}
                      onCheckedChange={(checked) => updateNotificationSettings({ productUpdates: checked })}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="layout" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Layout Settings</CardTitle>
                <CardDescription>
                  Configure how content is displayed throughout the application.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4">
                  <div>
                    <Label htmlFor="layout-density" className="text-base mb-2 block">Layout Density</Label>
                    <Select 
                      value={preferences.layout} 
                      onValueChange={(value) => handleLayoutChange(value as LayoutPreference)}
                    >
                      <SelectTrigger id="layout-density">
                        <SelectValue placeholder="Select layout density" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="compact">Compact</SelectItem>
                        <SelectItem value="default">Default</SelectItem>
                        <SelectItem value="comfortable">Comfortable</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground mt-1">
                      Controls spacing and density of UI elements
                    </p>
                  </div>
                  
                  <div>
                    <Label htmlFor="dashboard-layout" className="text-base mb-2 block">Dashboard Layout</Label>
                    <Select 
                      value={preferences.dashboardLayout} 
                      onValueChange={(value) => handleDashboardLayoutChange(value as DashboardLayout)}
                    >
                      <SelectTrigger id="dashboard-layout">
                        <SelectValue placeholder="Select dashboard layout" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cards">Card View</SelectItem>
                        <SelectItem value="tables">Table View</SelectItem>
                        <SelectItem value="mixed">Mixed View</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground mt-1">
                      Default view for dashboard elements
                    </p>
                  </div>
                  
                  <div>
                    <Label htmlFor="items-per-page" className="text-base mb-2 block">
                      Items Per Page: {preferences.itemsPerPage}
                    </Label>
                    <Slider
                      id="items-per-page"
                      min={5}
                      max={100}
                      step={5}
                      value={[preferences.itemsPerPage]}
                      onValueChange={(values) => updatePreferences({ itemsPerPage: values[0] })}
                      className="w-full"
                    />
                    <p className="text-sm text-muted-foreground mt-1">
                      Number of items to display per page in lists and tables
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between mt-2">
                    <div>
                      <Label htmlFor="auto-refresh" className="text-base">Auto-Refresh Analytics</Label>
                      <p className="text-sm text-muted-foreground">Automatically refresh analytics data</p>
                    </div>
                    <Switch 
                      id="auto-refresh" 
                      checked={preferences.analyticsAutoRefresh}
                      onCheckedChange={(checked) => updatePreferences({ analyticsAutoRefresh: checked })}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between mt-2">
                    <div>
                      <Label htmlFor="sidebar-collapsed" className="text-base">Collapsed Sidebar</Label>
                      <p className="text-sm text-muted-foreground">Start with sidebar collapsed</p>
                    </div>
                    <Switch 
                      id="sidebar-collapsed" 
                      checked={preferences.sidebarCollapsed}
                      onCheckedChange={(checked) => updatePreferences({ sidebarCollapsed: checked })}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="language" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Language Settings</CardTitle>
                <CardDescription>
                  Choose your preferred language for the Geopt interface.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  <div>
                    <Label htmlFor="language" className="text-base mb-2 block">Interface Language</Label>
                    <Select 
                      value={preferences.language} 
                      onValueChange={(value) => handleLanguageChange(value as LanguageCode)}
                    >
                      <SelectTrigger id="language">
                        <SelectValue placeholder="Select language" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(languageNames).map(([code, name]) => (
                          <SelectItem key={code} value={code}>{name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground mt-1">
                      This will change the language used throughout the application
                    </p>
                    
                    {preferences.language !== 'en' && (
                      <div className="flex items-center gap-2 mt-4 p-3 rounded-md bg-yellow-50 dark:bg-yellow-950 text-yellow-800 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800">
                        <AlertCircle className="h-5 w-5 flex-shrink-0" />
                        <span className="text-sm">
                          Some content may still appear in English while we complete translation.
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="prompt-templates" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Prompt Templates Settings</CardTitle>
                <CardDescription>
                  Manage your default prompt templates and settings.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4">
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium text-lg mb-3">SEO Content Analysis</h3>
                    <p className="text-sm text-muted-foreground mb-4">Analyzes content for SEO effectiveness</p>
                    
                    <div className="bg-muted p-3 rounded text-sm font-mono whitespace-pre-wrap mb-4">
                      You are an SEO expert. Analyze the following content for search optimization:<br /><br />
                      {'{{content}}'}
                    </div>
                    
                    <div className="flex gap-2">
                      <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                        seo
                      </span>
                      <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                        content
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium text-lg mb-3">E-E-A-T Analysis</h3>
                    <p className="text-sm text-muted-foreground mb-4">Evaluates content for E-E-A-T signals</p>
                    
                    <div className="bg-muted p-3 rounded text-sm font-mono whitespace-pre-wrap mb-4">
                      You are a Google quality rater. Analyze the following content for Experience, Expertise, Authoritativeness, and Trustworthiness signals:<br /><br />
                      {'{{content}}'}
                    </div>
                    
                    <div className="flex gap-2">
                      <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300">
                        eeat
                      </span>
                      <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300">
                        quality
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <div className="flex justify-between w-full">
                  <Button variant="outline">
                    Create New Template
                  </Button>
                  <Button>
                    Manage Templates
                  </Button>
                </div>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}