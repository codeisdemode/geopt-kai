import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Loader2, Zap, ArrowLeft, CheckCircle, Clock, AlertCircle, Globe } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { listRecommendations } from "@/lib/openai";
import { getPriorityColor } from "@/lib/utils";
import { Recommendations } from "@/components/dashboard/recommendations";
import { RecommendationGenerator } from "@/components/recommendation/recommendation-generator";
import { Sidebar } from "@/components/ui/sidebar";
import { useLocalStorage } from "@/hooks/use-local-storage";
import type { Recommendation, Website } from "@/types";

export default function RecommendationsPage() {
  const [, setLocation] = useLocation();
  const [selectedTab, setSelectedTab] = useState("all");
  
  // Store selected website ID in local storage for persistence
  const [selectedWebsiteId, setSelectedWebsiteId] = useLocalStorage<number | null>(
    "geopt-selected-website-recommendations",
    null
  );
  
  // Get all websites
  const { data: websites, isLoading: isLoadingWebsites } = useQuery<Website[]>({
    queryKey: ["/api/websites"],
    retry: false,
  });
  
  // Determine which website to use
  const [selectedWebsite, setSelectedWebsite] = useState<Website | null>(null);
  
  // Update selected website when websites data changes or selectedWebsiteId changes
  useEffect(() => {
    if (websites && Array.isArray(websites) && websites.length > 0) {
      // If we have a stored website ID and it exists in the list, use it
      if (selectedWebsiteId) {
        const storedWebsite = websites.find((site: Website) => site.id === selectedWebsiteId);
        if (storedWebsite) {
          setSelectedWebsite(storedWebsite);
          return;
        }
      }
      
      // Otherwise use the first website
      setSelectedWebsite(websites[0]);
      setSelectedWebsiteId(websites[0].id);
    }
  }, [websites, selectedWebsiteId, setSelectedWebsiteId]);
  
  // Handle website selection change
  const handleWebsiteChange = (websiteId: string) => {
    if (websites && Array.isArray(websites)) {
      const id = parseInt(websiteId, 10);
      const website = websites.find((site: Website) => site.id === id);
      if (website) {
        setSelectedWebsite(website);
        setSelectedWebsiteId(id);
      }
    }
  };
  
  // Get recommendations for the selected website
  const { data: recommendations, isLoading: isLoadingRecommendations } = useQuery<Recommendation[]>({
    queryKey: [`/api/websites/${selectedWebsite?.id}/recommendations`],
    queryFn: () => selectedWebsite?.id ? listRecommendations(selectedWebsite.id) : Promise.resolve([]),
    enabled: !!selectedWebsite?.id,
    retry: false,
  });
  
  const pendingRecommendations = recommendations?.filter((rec: Recommendation) => rec.status === "pending") || [];
  const inProgressRecommendations = recommendations?.filter((rec: Recommendation) => rec.status === "in_progress") || [];
  const completedRecommendations = recommendations?.filter((rec: Recommendation) => rec.status === "completed") || [];
  
  // Filter recommendations based on the selected tab
  const filteredRecommendations = selectedTab === "all" 
    ? recommendations 
    : selectedTab === "pending" 
      ? pendingRecommendations 
      : selectedTab === "in_progress" 
        ? inProgressRecommendations 
        : completedRecommendations;
  
  if (isLoadingWebsites) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }
  
  if (!selectedWebsite) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <h1 className="text-2xl font-bold">No Websites Found</h1>
        <p className="text-gray-600">Add a website to get started with recommendations.</p>
        <Button onClick={() => setLocation("/websites")}>Add Website</Button>
      </div>
    );
  }
  
  return (
    <div className="flex">
      <Sidebar />
      
      <div className="flex-1 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <Button variant="ghost" size="sm" onClick={() => setLocation("/dashboard")} className="mb-2">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <h1 className="text-2xl font-bold">Recommendations</h1>
            <p className="text-gray-600">AI-powered recommendations to improve website performance</p>
          </div>
          
          {/* Website Selector */}
          {websites && Array.isArray(websites) && websites.length > 1 && (
            <div className="min-w-[250px]">
              <Select 
                value={selectedWebsite?.id?.toString() || ''} 
                onValueChange={handleWebsiteChange}
              >
                <SelectTrigger className="w-full">
                  <div className="flex items-center">
                    <Globe className="h-4 w-4 mr-2 text-gray-500" />
                    <SelectValue placeholder="Select a website" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {websites.map((website: Website) => (
                    <SelectItem key={website.id} value={website.id.toString()}>
                      <div className="flex items-center">
                        <span className="truncate">{website.url}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
              <div className="flex justify-between items-center mb-4">
                <TabsList>
                  <TabsTrigger value="all" className="relative">
                    All
                    {recommendations && recommendations.length > 0 && (
                      <Badge className="ml-2 bg-gray-200 text-gray-800">{recommendations.length}</Badge>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="pending" className="relative">
                    Pending
                    {pendingRecommendations.length > 0 && (
                      <Badge className="ml-2 bg-amber-200 text-amber-800">{pendingRecommendations.length}</Badge>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="in_progress" className="relative">
                    In Progress
                    {inProgressRecommendations.length > 0 && (
                      <Badge className="ml-2 bg-blue-200 text-blue-800">{inProgressRecommendations.length}</Badge>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="completed" className="relative">
                    Completed
                    {completedRecommendations.length > 0 && (
                      <Badge className="ml-2 bg-green-200 text-green-800">{completedRecommendations.length}</Badge>
                    )}
                  </TabsTrigger>
                </TabsList>
              </div>
              
              <TabsContent value={selectedTab} className="mt-0">
                {isLoadingRecommendations ? (
                  <Card>
                    <CardContent className="pt-6 flex justify-center">
                      <Loader2 className="animate-spin h-8 w-8 text-blue-500" />
                    </CardContent>
                  </Card>
                ) : filteredRecommendations && filteredRecommendations.length > 0 ? (
                  <div className="space-y-4">
                    {filteredRecommendations.map((rec: Recommendation) => (
                      <RecommendationCard key={rec.id} recommendation={rec} />
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center py-8">
                        <Zap className="h-12 w-12 text-amber-500 mx-auto mb-4" />
                        <h3 className="text-lg font-medium mb-2">No Recommendations Found</h3>
                        <p className="text-gray-600 mb-4">
                          Generate AI recommendations to improve your website's performance.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </div>
          
          <div>
            <RecommendationGenerator website={selectedWebsite as Website} />
            
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="text-lg">Recommendation Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
                      <AlertCircle className="h-4 w-4 text-amber-500 mr-2" />
                      <span className="text-sm">Pending</span>
                    </div>
                    <Badge variant="outline" className="bg-amber-50">
                      {pendingRecommendations.length}
                    </Badge>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 text-blue-500 mr-2" />
                      <span className="text-sm">In Progress</span>
                    </div>
                    <Badge variant="outline" className="bg-blue-50">
                      {inProgressRecommendations.length}
                    </Badge>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                      <span className="text-sm">Completed</span>
                    </div>
                    <Badge variant="outline" className="bg-green-50">
                      {completedRecommendations.length}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

function RecommendationCard({ recommendation }: { recommendation: Recommendation }) {
  // Status icon mapping
  const StatusIcon = recommendation.status === "completed" 
    ? CheckCircle 
    : recommendation.status === "in_progress" 
      ? Clock 
      : AlertCircle;
  
  // Status color mapping
  const statusColor = recommendation.status === "completed" 
    ? "text-green-500" 
    : recommendation.status === "in_progress" 
      ? "text-blue-500" 
      : "text-amber-500";
  
  // Status badge variant mapping
  const statusVariant = recommendation.status === "completed" 
    ? "success" 
    : recommendation.status === "in_progress" 
      ? "secondary" 
      : "warning";
  
  // Status text mapping
  const statusText = recommendation.status === "completed" 
    ? "Completed" 
    : recommendation.status === "in_progress" 
      ? "In Progress" 
      : "Pending";
  
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg">{recommendation.title}</CardTitle>
            <CardDescription>
              Type: {recommendation.type.charAt(0).toUpperCase() + recommendation.type.slice(1)}
            </CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant={getPriorityColor(recommendation.priority) as any}>
              {recommendation.priority.charAt(0).toUpperCase() + recommendation.priority.slice(1)} Priority
            </Badge>
            <Badge variant={statusVariant as any}>
              <StatusIcon className={`h-3 w-3 mr-1 ${statusColor}`} />
              {statusText}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-600">{recommendation.description}</p>
      </CardContent>
      <CardFooter className="pt-0 justify-between">
        <div className="text-xs text-gray-500">
          Created: {new Date(recommendation.createdAt).toLocaleDateString()}
        </div>
        <div className="flex space-x-2">
          {recommendation.status === "pending" && (
            <Button size="sm" variant="outline">Mark In Progress</Button>
          )}
          {recommendation.status === "in_progress" && (
            <Button size="sm" variant="outline">Mark Complete</Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}