import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, useLocation } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AIVisibilityHeatmap } from '@/components/heatmap/ai-visibility-heatmap';
import { Sidebar } from '@/components/ui/sidebar';
import { apiRequest } from '@/lib/queryClient';
import { ArrowLeft, Eye, TrendingUp, AlertTriangle, Target } from 'lucide-react';
import { Link } from 'wouter';

interface Website {
  id: number;
  url: string;
  name: string;
  status: string;
  pageCount?: number;
}

export default function HeatmapAnalysisPage() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const websiteId = params.id ? parseInt(params.id) : null;
  const [selectedWebsiteId, setSelectedWebsiteId] = useState<number | null>(websiteId);

  // Fetch websites for selection
  const { data: websites, isLoading: websitesLoading } = useQuery<Website[]>({
    queryKey: ['/api/websites']
  });

  // Fetch specific website details if ID is provided
  const { data: currentWebsite, isLoading: websiteLoading } = useQuery<Website>({
    queryKey: [`/api/websites/${selectedWebsiteId}`],
    enabled: !!selectedWebsiteId
  });

  const handleWebsiteChange = (websiteId: string) => {
    const id = parseInt(websiteId);
    setSelectedWebsiteId(id);
    setLocation(`/heatmap-analysis/${id}`);
  };

  const renderWebsiteSelector = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Select Website for Heatmap Analysis
        </CardTitle>
        <CardDescription>
          Choose a website to analyze AI visibility patterns across content segments
        </CardDescription>
      </CardHeader>
      <CardContent>
        {websitesLoading ? (
          <div className="animate-pulse">
            <div className="h-10 bg-gray-200 rounded"></div>
          </div>
        ) : (
          <Select value={selectedWebsiteId?.toString()} onValueChange={handleWebsiteChange}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Choose a website to analyze..." />
            </SelectTrigger>
            <SelectContent>
              {websites?.map((website) => (
                <SelectItem key={website.id} value={website.id.toString()}>
                  <div className="flex justify-between items-center w-full">
                    <span>{website.name || website.url}</span>
                    <div className="flex items-center gap-2 ml-4">
                      <Badge variant={website.status === 'active' ? 'default' : 'secondary'}>
                        {website.status}
                      </Badge>
                      {website.pageCount && (
                        <Badge variant="outline">
                          {website.pageCount} pages
                        </Badge>
                      )}
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </CardContent>
    </Card>
  );

  const renderNoWebsitesMessage = () => (
    <Alert>
      <AlertTriangle className="h-4 w-4" />
      <AlertDescription>
        No websites available for analysis. Please add and crawl websites first.
        <div className="mt-2">
          <Link href="/website-indexing">
            <Button size="sm">Add Website</Button>
          </Link>
        </div>
      </AlertDescription>
    </Alert>
  );

  const renderWebsiteNotFound = () => (
    <Alert>
      <AlertTriangle className="h-4 w-4" />
      <AlertDescription>
        Website not found or no content available for analysis. Please ensure the website has been crawled.
      </AlertDescription>
    </Alert>
  );

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="bg-white border-b px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                  <Eye className="h-6 w-6" />
                  AI Visibility Heatmap Analysis
                </h1>
                <p className="text-sm text-gray-600 mt-1">
                  Segment-level mathematical analysis for AI search optimization
                </p>
              </div>
            </div>
            
            {currentWebsite && (
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  {currentWebsite.url}
                </Badge>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {!websites || websites.length === 0 ? (
            renderNoWebsitesMessage()
          ) : !selectedWebsiteId ? (
            renderWebsiteSelector()
          ) : websiteLoading ? (
            <Card>
              <CardContent className="p-6">
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-32 bg-gray-200 rounded"></div>
                </div>
              </CardContent>
            </Card>
          ) : !currentWebsite ? (
            renderWebsiteNotFound()
          ) : (
            <>
              {/* Website Overview */}
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>{currentWebsite.name || currentWebsite.url}</CardTitle>
                      <CardDescription>
                        Mathematical heatmap analysis powered by 7-factor AI visibility scoring
                      </CardDescription>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setSelectedWebsiteId(null)}
                    >
                      Change Website
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">V_i</div>
                      <div className="text-sm text-gray-600">AI Visibility</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">Q_i</div>
                      <div className="text-sm text-gray-600">Query Intent</div>
                    </div>
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                      <div className="text-2xl font-bold text-orange-600">S_i</div>
                      <div className="text-sm text-gray-600">Schema Alignment</div>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">T_i</div>
                      <div className="text-sm text-gray-600">Format Signal</div>
                    </div>
                  </div>
                  
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-medium mb-2">Analysis Framework</h4>
                    <p className="text-sm text-gray-600">
                      This heatmap uses advanced mathematical modeling to analyze content segments 
                      across 7 key factors: AI Visibility (V_i), E-E-A-T (E_i), Schema Alignment (S_i), 
                      Query Intent Match (Q_i), Freshness (F_i), Authority Signal (A_i), and Format Signal (T_i).
                      Each segment receives a composite saliency score using weighted feature vectors.
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Heatmap Analysis Component */}
              <AIVisibilityHeatmap websiteId={selectedWebsiteId} />
              
              {/* Technical Documentation */}
              <Card>
                <CardHeader>
                  <CardTitle>Mathematical Framework Details</CardTitle>
                  <CardDescription>
                    Understanding the scoring methodology
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium mb-2">Feature Vector Calculation</h4>
                      <code className="text-sm bg-gray-100 p-2 rounded block">
                        Saliency(s_i) = w⃗ · x_i⃗
                      </code>
                      <p className="text-sm text-gray-600 mt-2">
                        Each content segment gets a 7-dimensional feature vector combined with 
                        configurable weight vectors for personalized optimization priorities.
                      </p>
                    </div>
                    
                    <div>
                      <h4 className="font-medium mb-2">Heatmap Color Thresholds</h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 bg-red-500 rounded"></div>
                          <span>Excellent (80%+): High AI visibility</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 bg-orange-500 rounded"></div>
                          <span>Good (60-80%): Moderate visibility</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                          <span>Fair (40-60%): Needs improvement</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 bg-blue-500 rounded"></div>
                          <span>Poor (40%-): Requires optimization</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}