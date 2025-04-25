import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/ui/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SchemaAnalyzer } from "@/components/schema/schema-analyzer";
import { SchemaResults } from "@/components/schema/schema-results";
import { Website } from "@/types";

export default function SchemaAnalysis() {
  const [selectedWebsiteId, setSelectedWebsiteId] = useState<number | null>(null);
  const [analyzedUrl, setAnalyzedUrl] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);

  // Fetch websites data
  const { data: websites = [] } = useQuery<Website[]>({
    queryKey: ["/api/websites"],
  });

  // Get websiteId from URL if present
  const urlParams = new URLSearchParams(window.location.search);
  const websiteIdFromUrl = urlParams.get("websiteId");

  // Set the selected website ID from URL parameter if available
  useState(() => {
    if (websiteIdFromUrl && !selectedWebsiteId) {
      setSelectedWebsiteId(Number(websiteIdFromUrl));
    }
  });

  const handleAnalysisComplete = (result: any, url: string) => {
    setAnalysisResult(result);
    setAnalyzedUrl(url);
  };

  return (
    <div className="min-h-screen flex">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header />
        
        <main className="flex-1 overflow-auto p-4 md:p-6 bg-gray-50">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold text-gray-900">Schema Analysis</h1>
            <p className="text-gray-600 mt-1">
              Analyze your website's structured data for optimal AI visibility
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Analyze Website Schema</CardTitle>
                <CardDescription>
                  Check your website's structured data markup for AI optimization
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SchemaAnalyzer 
                  websites={websites} 
                  initialWebsiteId={selectedWebsiteId}
                  onWebsiteSelect={setSelectedWebsiteId}
                  onAnalysisComplete={handleAnalysisComplete}
                />
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>About Schema Markup</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 text-sm">
                    <p>
                      <strong>Schema markup</strong> is a standardized form of structured data that helps search engines understand the content of your website.
                    </p>
                    
                    <p>
                      Implementing proper schema markup is crucial for AI visibility, as it provides clear semantic context for AI systems to interpret your content.
                    </p>
                    
                    <div className="flex gap-3 mt-4">
                      <div className="flex-none w-8 h-8 rounded-full bg-primary-500 bg-opacity-10 text-primary-500 flex items-center justify-center">
                        <i className="ri-lightbulb-line"></i>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">Schema Benefits</h4>
                        <ul className="list-disc list-inside mt-1 text-gray-600 space-y-1">
                          <li>Improves AI assistant understanding</li>
                          <li>Enables rich results in search</li>
                          <li>Increases content relevance signals</li>
                          <li>Enhances information extraction</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Popular Schema Types</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="border border-gray-200 rounded p-2">
                      <div className="font-medium">Article</div>
                      <div className="text-xs text-gray-500">News, blog posts</div>
                    </div>
                    <div className="border border-gray-200 rounded p-2">
                      <div className="font-medium">Product</div>
                      <div className="text-xs text-gray-500">E-commerce items</div>
                    </div>
                    <div className="border border-gray-200 rounded p-2">
                      <div className="font-medium">FAQ</div>
                      <div className="text-xs text-gray-500">Questions & answers</div>
                    </div>
                    <div className="border border-gray-200 rounded p-2">
                      <div className="font-medium">HowTo</div>
                      <div className="text-xs text-gray-500">Step-by-step guides</div>
                    </div>
                    <div className="border border-gray-200 rounded p-2">
                      <div className="font-medium">LocalBusiness</div>
                      <div className="text-xs text-gray-500">Business info</div>
                    </div>
                    <div className="border border-gray-200 rounded p-2">
                      <div className="font-medium">Person</div>
                      <div className="text-xs text-gray-500">Author information</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {analysisResult && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Schema Analysis Results</CardTitle>
                <CardDescription>
                  {analyzedUrl}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SchemaResults results={analysisResult} />
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
