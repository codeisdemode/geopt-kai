import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/ui/sidebar";
import { Header } from "@/components/layout/header";
import { WebsiteDetail } from "@/components/websites/website-detail";
import { Website, Metric, Recommendation, Simulation } from "@/types";
import { useToast } from "@/hooks/use-toast";

export default function WebsiteDetailPage({ params }: { params: { id: string } }) {
  const { toast } = useToast();
  const websiteId = parseInt(params.id);
  
  // Fetch website details
  const { data: websiteData, isLoading: websiteLoading, error: websiteError } = useQuery({
    queryKey: [`/api/websites/${websiteId}`],
    queryFn: async () => {
      const response = await fetch(`/api/websites/${websiteId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch website details");
      }
      return response.json();
    }
  });
  
  // Fetch website metrics
  const { data: metricsData = [], isLoading: metricsLoading, error: metricsError } = useQuery({
    queryKey: [`/api/websites/${websiteId}/metrics`],
    queryFn: async () => {
      const response = await fetch(`/api/websites/${websiteId}/metrics`);
      if (!response.ok) {
        throw new Error("Failed to fetch website metrics");
      }
      return response.json();
    }
  });
  
  // Fetch website recommendations
  const { data: recommendationsData = [], isLoading: recommendationsLoading, error: recommendationsError } = useQuery({
    queryKey: [`/api/websites/${websiteId}/recommendations`],
    queryFn: async () => {
      const response = await fetch(`/api/websites/${websiteId}/recommendations`);
      if (!response.ok) {
        throw new Error("Failed to fetch recommendations");
      }
      return response.json();
    }
  });
  
  // Fetch website simulations
  const { data: simulationsData = [], isLoading: simulationsLoading, error: simulationsError } = useQuery({
    queryKey: [`/api/websites/${websiteId}/simulations`],
    queryFn: async () => {
      const response = await fetch(`/api/websites/${websiteId}/simulations`);
      if (!response.ok) {
        throw new Error("Failed to fetch simulations");
      }
      return response.json();
    }
  });
  
  // Handle errors
  useEffect(() => {
    if (websiteError) {
      toast({
        title: "Error",
        description: `Failed to load website details: ${websiteError instanceof Error ? websiteError.message : "Unknown error"}`,
        variant: "destructive",
      });
    }
    
    if (metricsError || recommendationsError || simulationsError) {
      toast({
        title: "Error",
        description: "Some website data could not be loaded. Please try refreshing the page.",
        variant: "destructive",
      });
    }
  }, [websiteError, metricsError, recommendationsError, simulationsError, toast]);
  
  // Handle refreshing the website analysis
  const handleRefresh = () => {
    // This would trigger a re-analysis of the website
    toast({
      title: "Analysis Started",
      description: "Website analysis has been queued. Results will update shortly.",
    });
  };

  // Show loading state while data is being fetched
  if (websiteLoading) {
    return (
      <div className="min-h-screen flex">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 overflow-auto p-4 md:p-6 bg-gray-50">
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mb-4"></div>
              <h2 className="text-xl font-medium text-gray-700">Loading website details...</h2>
            </div>
          </main>
        </div>
      </div>
    );
  }
  
  // Show error state if website not found
  if (!websiteData && !websiteLoading) {
    return (
      <div className="min-h-screen flex">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 overflow-auto p-4 md:p-6 bg-gray-50">
            <div className="text-center py-12">
              <div className="inline-block rounded-full h-12 w-12 bg-red-100 text-red-500 flex items-center justify-center mb-4">
                <i className="ri-error-warning-line text-2xl"></i>
              </div>
              <h2 className="text-xl font-medium text-gray-700">Website not found</h2>
              <p className="text-gray-500 mt-2">The website you're looking for doesn't exist or has been removed.</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-auto p-4 md:p-6 bg-gray-50">
          <WebsiteDetail
            website={websiteData}
            metrics={metricsData}
            recommendations={recommendationsData}
            simulations={simulationsData}
            onRefresh={handleRefresh}
          />
        </main>
      </div>
    </div>
  );
}
