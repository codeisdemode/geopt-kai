import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/ui/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EeatAnalyzer } from "@/components/eeat/eeat-analyzer";
import { EeatResults } from "@/components/eeat/eeat-results";
import { Website } from "@/types";

export default function EeatAnalysis() {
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
            <h1 className="text-2xl font-semibold text-gray-900">E-E-A-T Analysis</h1>
            <p className="text-gray-600 mt-1">
              Analyze your website's Experience, Expertise, Authoritativeness, and Trustworthiness for better AI search visibility
            </p>
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="text-sm font-medium text-blue-900 mb-2">Why E-E-A-T Matters for AI Search</h3>
              <p className="text-sm text-blue-800">
                Large language models heavily favor trusted, authoritative sources when generating responses. 
                Strong E-E-A-T signals increase the likelihood that AI systems will cite and recommend your content.
                This analysis helps optimize your content structure and credibility for maximum AI visibility.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Analyze E-E-A-T Signals</CardTitle>
                <CardDescription>
                  Evaluate how well your content demonstrates E-E-A-T factors for AI systems
                </CardDescription>
              </CardHeader>
              <CardContent>
                <EeatAnalyzer 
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
                  <CardTitle>What is E-E-A-T?</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 text-sm">
                    <p>
                      <strong>E-E-A-T</strong> stands for Experience, Expertise, Authoritativeness, and Trustworthiness - key factors that AI systems use to evaluate content quality.
                    </p>
                    
                    <div className="space-y-3 mt-4">
                      <div className="flex gap-3">
                        <div className="flex-none w-8 h-8 rounded-full bg-primary-500 bg-opacity-10 text-primary-500 flex items-center justify-center">
                          <i className="ri-user-star-line"></i>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">Experience</h4>
                          <p className="text-gray-600">First-hand experience with the topic</p>
                        </div>
                      </div>
                      
                      <div className="flex gap-3">
                        <div className="flex-none w-8 h-8 rounded-full bg-secondary-500 bg-opacity-10 text-secondary-500 flex items-center justify-center">
                          <i className="ri-graduation-cap-line"></i>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">Expertise</h4>
                          <p className="text-gray-600">Knowledge and skills in the subject area</p>
                        </div>
                      </div>
                      
                      <div className="flex gap-3">
                        <div className="flex-none w-8 h-8 rounded-full bg-info-500 bg-opacity-10 text-info-500 flex items-center justify-center">
                          <i className="ri-award-line"></i>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">Authoritativeness</h4>
                          <p className="text-gray-600">Recognition as an authority in the field</p>
                        </div>
                      </div>
                      
                      <div className="flex gap-3">
                        <div className="flex-none w-8 h-8 rounded-full bg-warning-500 bg-opacity-10 text-warning-500 flex items-center justify-center">
                          <i className="ri-shield-check-line"></i>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">Trustworthiness</h4>
                          <p className="text-gray-600">Accurate, transparent, and honest content</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Why E-E-A-T Matters for AI</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 text-sm">
                    <p>
                      AI systems like Google's SGE and Bing Chat prioritize content with strong E-E-A-T signals when generating responses.
                    </p>
                    
                    <div className="bg-gray-50 p-3 rounded-md mt-2">
                      <h4 className="font-medium text-gray-900 mb-2">Key Benefits:</h4>
                      <ul className="list-disc list-inside space-y-1 text-gray-600">
                        <li>Higher visibility in AI-generated responses</li>
                        <li>More frequent content citations</li>
                        <li>Better topical authority recognition</li>
                        <li>Increased trust from users and AI systems</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {analysisResult && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>E-E-A-T Analysis Results</CardTitle>
                <CardDescription>
                  {analyzedUrl}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <EeatResults results={analysisResult} />
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
