import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sidebar } from "@/components/ui/sidebar";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar
} from "recharts";
import { Search, Globe, BarChart2 } from "lucide-react";
import { type Website } from "@shared/schema";

const mockCompetitiveData = [
  {
    name: "Your Website",
    eeat: 85,
    schemaMarkup: 78,
    aiVisibility: 92,
    semanticCoverage: 80,
    citationsCount: 65,
  },
  {
    name: "Competitor A",
    eeat: 70,
    schemaMarkup: 90,
    aiVisibility: 85,
    semanticCoverage: 75,
    citationsCount: 80,
  },
  {
    name: "Competitor B",
    eeat: 65,
    schemaMarkup: 60,
    aiVisibility: 70,
    semanticCoverage: 85,
    citationsCount: 55,
  },
  {
    name: "Competitor C",
    eeat: 92,
    schemaMarkup: 85,
    aiVisibility: 80,
    semanticCoverage: 90,
    citationsCount: 95,
  },
];

// Computed radar data from analysis data
const computeRadarData = (data: typeof mockCompetitiveData) => data.map(item => ({
  subject: item.name,
  "E-E-A-T": item.eeat,
  "Schema Markup": item.schemaMarkup,
  "AI Visibility": item.aiVisibility,
  "Semantic Coverage": item.semanticCoverage,
  "Citations": item.citationsCount,
}));

export default function CompetitiveAnalysis() {
  const [activeTab, setActiveTab] = useState("analysis");
  const [selectedWebsite, setSelectedWebsite] = useState<number | null>(null);
  const [competitorUrls, setCompetitorUrls] = useState<string[]>([""]);
  const [analysisNote, setAnalysisNote] = useState("");
  const [isRunningAnalysis, setIsRunningAnalysis] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [analysisData, setAnalysisData] = useState(mockCompetitiveData);

  // Radar data
  const radarData = useMemo(() => computeRadarData(analysisData), [analysisData]);

  const { data: websites, isLoading: websitesLoading } = useQuery<Website[]>({
    queryKey: ["/api/websites"],
  });

  const handleAddCompetitor = () => {
    setCompetitorUrls([...competitorUrls, ""]);
  };

  const handleCompetitorChange = (index: number, value: string) => {
    const updatedUrls = [...competitorUrls];
    updatedUrls[index] = value;
    setCompetitorUrls(updatedUrls);
  };

  const handleRemoveCompetitor = (index: number) => {
    if (competitorUrls.length > 1) {
      const updatedUrls = [...competitorUrls];
      updatedUrls.splice(index, 1);
      setCompetitorUrls(updatedUrls);
    }
  };

  const handleRunAnalysis = async () => {
    try {
      if (!selectedWebsite || competitorUrls[0] === "") {
        return;
      }
      
      // Filter out empty URLs
      const validCompetitorUrls = competitorUrls.filter(url => url.trim() !== "");
      if (validCompetitorUrls.length === 0) {
        return;
      }
      
      console.log("Running competitive analysis for competitors:", validCompetitorUrls);
      setIsRunningAnalysis(true);
      
      // Simulate API call - in a real app, this would be an actual API request
      setTimeout(() => {
        // Create custom analysis data based on inputs
        const yourWebsite = websites?.find(site => site.id === selectedWebsite);
        
        if (yourWebsite) {
          const customData = [
            {
              name: "Your Website",
              eeat: 85,
              schemaMarkup: 78,
              aiVisibility: 92,
              semanticCoverage: 80,
              citationsCount: 65,
            },
            ...validCompetitorUrls.map((url, idx) => ({
              name: `Competitor ${idx + 1}`,
              eeat: 65 + Math.floor(Math.random() * 25),
              schemaMarkup: 60 + Math.floor(Math.random() * 30),
              aiVisibility: 70 + Math.floor(Math.random() * 25),
              semanticCoverage: 75 + Math.floor(Math.random() * 15),
              citationsCount: 55 + Math.floor(Math.random() * 40),
            }))
          ];
          
          setAnalysisData(customData);
          setAnalysisComplete(true);
          setActiveTab("analysis");
        }
        
        setIsRunningAnalysis(false);
      }, 2000);
    } catch (error) {
      console.error("Error running analysis:", error);
      setIsRunningAnalysis(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <div className="container mx-auto py-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Competitive Analysis</h1>
              <p className="text-gray-500 dark:text-gray-400">
                Compare your website with competitors across key AI optimization metrics
              </p>
            </div>
            <div>
              <Button variant="outline" className="mr-2">
                <Search className="mr-2 h-4 w-4" />
                Find Competitors
              </Button>
              <Button>
                <BarChart2 className="mr-2 h-4 w-4" />
                Export Report
              </Button>
            </div>
          </div>

          <Tabs defaultValue="analysis" value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="analysis" className="relative">
                Analysis Dashboard
                {analysisComplete && <span className="absolute top-0 right-2 text-green-500 text-xs">✓</span>}
              </TabsTrigger>
              <TabsTrigger value="setup">Setup Competitors</TabsTrigger>
            </TabsList>

            <TabsContent value="analysis" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Competitive Performance</CardTitle>
                  <CardDescription>
                    Key performance metrics compared to your top competitors
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                      <h3 className="text-lg font-medium mb-4">Metrics Comparison</h3>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart
                          data={analysisData}
                          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="eeat" fill="#8884d8" name="E-E-A-T Score" />
                          <Bar dataKey="schemaMarkup" fill="#82ca9d" name="Schema Markup" />
                          <Bar dataKey="aiVisibility" fill="#ffc658" name="AI Visibility" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                      <h3 className="text-lg font-medium mb-4">Competitive Radar</h3>
                      <ResponsiveContainer width="100%" height={300}>
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                          <PolarGrid />
                          <PolarAngleAxis dataKey="subject" />
                          <PolarRadiusAxis />
                          <Radar name="Your Website" dataKey="E-E-A-T" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                          <Radar name="Schema Markup" dataKey="Schema Markup" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.6} />
                          <Radar name="AI Visibility" dataKey="AI Visibility" stroke="#ffc658" fill="#ffc658" fillOpacity={0.6} />
                          <Legend />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Competitive Insights</CardTitle>
                  <CardDescription>
                    Detailed analysis of key AI optimization factors
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Website</TableHead>
                        <TableHead>E-E-A-T Score</TableHead>
                        <TableHead>Schema Markup</TableHead>
                        <TableHead>AI Visibility</TableHead>
                        <TableHead>Semantic Coverage</TableHead>
                        <TableHead>Citations</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {analysisData.map((item, index) => (
                        <TableRow key={index} className={index === 0 ? "bg-primary-50" : ""}>
                          <TableCell className="font-medium">{item.name}</TableCell>
                          <TableCell>{item.eeat}</TableCell>
                          <TableCell>{item.schemaMarkup}</TableCell>
                          <TableCell>{item.aiVisibility}</TableCell>
                          <TableCell>{item.semanticCoverage}</TableCell>
                          <TableCell>{item.citationsCount}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>AI Visibility Gaps</CardTitle>
                  <CardDescription>
                    Key content areas where competitors are outperforming your website
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-orange-50 border border-orange-100 rounded-md">
                      <h3 className="font-medium text-orange-800 mb-2">Schema Implementation</h3>
                      <p className="text-orange-700">
                        Competitor C has more comprehensive schema markup implementation with 85% of pages using structured data, compared to 78% on your site.
                      </p>
                    </div>
                    <div className="p-4 bg-blue-50 border border-blue-100 rounded-md">
                      <h3 className="font-medium text-blue-800 mb-2">Citation Frequency</h3>
                      <p className="text-blue-700">
                        Competitor C has 46% more citations from authoritative sources, enhancing their E-E-A-T signals and AI visibility.
                      </p>
                    </div>
                    <div className="p-4 bg-green-50 border border-green-100 rounded-md">
                      <h3 className="font-medium text-green-800 mb-2">Semantic Coverage</h3>
                      <p className="text-green-700">
                        Your semantic coverage is 5% lower than Competitor C. Expanding content to cover more related topics and entities would improve AI visibility.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="setup" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Setup Competitive Analysis</CardTitle>
                  <CardDescription>
                    Select your website and add competitors to analyze
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div>
                      <Label htmlFor="website" className="text-base">Your Website</Label>
                      <div className="mt-2">
                        {websitesLoading ? (
                          <div>Loading websites...</div>
                        ) : (
                          <select 
                            id="website"
                            className="w-full border border-gray-300 rounded-md px-3 py-2"
                            value={selectedWebsite || ""}
                            onChange={(e) => setSelectedWebsite(Number(e.target.value) || null)}
                          >
                            <option value="">Select a website</option>
                            {websites?.map((website) => (
                              <option key={website.id} value={website.id}>
                                {website.url}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    </div>

                    <div>
                      <Label className="text-base">Competitor Websites</Label>
                      <p className="text-sm text-gray-500 mb-2">
                        Add up to 5 competitor websites to analyze
                      </p>
                      
                      <div className="space-y-3 mt-2">
                        {competitorUrls.map((url, index) => (
                          <div key={index} className="flex gap-2">
                            <div className="flex-1">
                              <div className="relative">
                                <Globe className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
                                <Input
                                  placeholder="https://competitor.com"
                                  value={url}
                                  onChange={(e) => handleCompetitorChange(index, e.target.value)}
                                  className="pl-8"
                                />
                              </div>
                            </div>
                            <Button
                              type="button"
                              variant="destructive"
                              onClick={() => handleRemoveCompetitor(index)}
                              disabled={competitorUrls.length <= 1}
                            >
                              Remove
                            </Button>
                          </div>
                        ))}
                      </div>
                      
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleAddCompetitor}
                        className="mt-3"
                        disabled={competitorUrls.length >= 5}
                      >
                        Add Competitor
                      </Button>
                    </div>

                    <div>
                      <Label htmlFor="notes" className="text-base">Analysis Notes</Label>
                      <Textarea
                        id="notes"
                        placeholder="Add any specific areas to focus on in the competitive analysis..."
                        className="mt-2 min-h-[100px]"
                        value={analysisNote}
                        onChange={(e) => setAnalysisNote(e.target.value)}
                      />
                    </div>

                    <div className="pt-4">
                      <Button 
                        className="w-full sm:w-auto" 
                        size="lg"
                        onClick={handleRunAnalysis}
                        disabled={!selectedWebsite || competitorUrls[0] === "" || isRunningAnalysis}
                      >
                        {isRunningAnalysis ? (
                          <>
                            <span className="animate-spin mr-2">⟳</span>
                            Analyzing...
                          </>
                        ) : (
                          "Run Competitive Analysis"
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}