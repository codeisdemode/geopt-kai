import React, { useState } from "react";
import { 
  LineChart, 
  Line, 
  BarChart,
  Bar,
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { PersistentSection } from "@/components/ui/persistent-layout";
import { Download, Share2 } from "lucide-react";

// Sample data - in production, this would come from the API
const performanceData = [
  { date: "2025-01", score: 76, impressions: 1200, clicks: 320, position: 6.7 },
  { date: "2025-02", score: 78, impressions: 1450, clicks: 380, position: 5.9 },
  { date: "2025-03", score: 82, impressions: 1700, clicks: 450, position: 5.2 },
  { date: "2025-04", score: 85, impressions: 2100, clicks: 520, position: 4.8 },
  { date: "2025-05", score: 89, impressions: 2450, clicks: 620, position: 4.1 },
  { date: "2025-06", score: 91, impressions: 2800, clicks: 710, position: 3.8 },
];

const AIEnginesData = [
  { engine: "Claude", score: 92 },
  { engine: "GPT-4", score: 89 },
  { engine: "Perplexity", score: 86 },
  { engine: "Gemini", score: 82 },
  { engine: "Mistral", score: 79 },
];

const EEATScores = [
  { metric: "Experience", score: 87 },
  { metric: "Expertise", score: 92 },
  { metric: "Authoritativeness", score: 78 },
  { metric: "Trustworthiness", score: 83 },
];

const contentTypePerformance = [
  { type: "Blog Posts", percentage: 35 },
  { type: "Product Pages", percentage: 25 },
  { type: "Landing Pages", percentage: 20 },
  { type: "FAQ Pages", percentage: 15 },
  { type: "Other", percentage: 5 },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82ca9d'];

interface DataVisualizationsProps {
  websiteId?: number;
  dateRange?: 'week' | 'month' | 'quarter' | 'year';
  className?: string;
}

export default function DataVisualizations({
  websiteId,
  dateRange = 'month',
  className = ''
}: DataVisualizationsProps) {
  const [selectedDateRange, setSelectedDateRange] = useState<string>(dateRange);
  
  const handleExportData = () => {
    // In production, this would export the data as CSV/Excel
    alert("Exporting data to CSV...");
  };
  
  const handleShareReport = () => {
    // In production, this would generate a shareable link
    alert("Generating shareable report link...");
  };
  
  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <h2 className="text-3xl font-bold">Performance Dashboard</h2>
        
        <div className="flex items-center gap-2">
          <Select value={selectedDateRange} onValueChange={setSelectedDateRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Last 7 days</SelectItem>
              <SelectItem value="month">Last 30 days</SelectItem>
              <SelectItem value="quarter">Last 90 days</SelectItem>
              <SelectItem value="year">Last 12 months</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline" size="sm" onClick={handleExportData}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          
          <Button variant="outline" size="sm" onClick={handleShareReport}>
            <Share2 className="mr-2 h-4 w-4" />
            Share
          </Button>
        </div>
      </div>
      
      <PersistentSection
        id="performance-metrics"
        title="AI Search Performance"
        description="Track how your content is performing in AI search engines over time"
      >
        <Tabs defaultValue="score" className="space-y-4">
          <TabsList>
            <TabsTrigger value="score">AI Search Score</TabsTrigger>
            <TabsTrigger value="impressions">Impressions</TabsTrigger>
            <TabsTrigger value="clicks">Clicks</TabsTrigger>
            <TabsTrigger value="position">Position</TabsTrigger>
          </TabsList>
          
          <TabsContent value="score" className="space-y-4">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={performanceData}
                  margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Area type="monotone" dataKey="score" stroke="#8884d8" fillOpacity={1} fill="url(#colorScore)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>
          
          <TabsContent value="impressions" className="space-y-4">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={performanceData}
                  margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="impressions" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>
          
          <TabsContent value="clicks" className="space-y-4">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={performanceData}
                  margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="clicks" stroke="#FF8042" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>
          
          <TabsContent value="position" className="space-y-4">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={performanceData}
                  margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis reversed domain={[0, 10]} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="position" stroke="#0088FE" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>
        </Tabs>
      </PersistentSection>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <PersistentSection
          id="engine-comparison"
          title="AI Engine Comparison"
          description="How your content performs across different AI engines"
        >
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={AIEnginesData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                layout="vertical"
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 100]} />
                <YAxis dataKey="engine" type="category" />
                <Tooltip />
                <Legend />
                <Bar dataKey="score" fill="#8884d8" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </PersistentSection>
        
        <PersistentSection
          id="eeat-radar"
          title="E-E-A-T Analysis"
          description="Experience, Expertise, Authoritativeness, Trustworthiness scores"
        >
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={EEATScores}>
                <PolarGrid />
                <PolarAngleAxis dataKey="metric" />
                <PolarRadiusAxis angle={30} domain={[0, 100]} />
                <Radar name="E-E-A-T Score" dataKey="score" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </PersistentSection>
      </div>
      
      <PersistentSection
        id="content-performance"
        title="Content Type Performance"
        description="Which types of content perform best with AI engines"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="col-span-2">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={contentTypePerformance}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="type" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="percentage" fill="#82ca9d" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={contentTypePerformance}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({name, percent}) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="percentage"
                  >
                    {contentTypePerformance.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </PersistentSection>
    </div>
  );
}