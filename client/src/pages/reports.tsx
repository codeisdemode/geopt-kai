import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Sidebar } from "@/components/ui/sidebar";
import { Header } from "@/components/layout/header";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  BarChart,
  Bar
} from "recharts";
import { Download, FileText, Filter, Calendar, Share2, BarChart2, ChevronDown, Search } from "lucide-react";
import { format } from "date-fns";
import { type Website, type Metric, type Recommendation } from "@shared/schema";

// Sample metrics data
const sampleMetricsData = [
  { date: "2023-04-01", aiVisibilityScore: 68, semanticCoverage: 72, eeatScore: 65 },
  { date: "2023-04-08", aiVisibilityScore: 70, semanticCoverage: 74, eeatScore: 68 },
  { date: "2023-04-15", aiVisibilityScore: 75, semanticCoverage: 76, eeatScore: 72 },
  { date: "2023-04-22", aiVisibilityScore: 72, semanticCoverage: 78, eeatScore: 75 },
  { date: "2023-04-29", aiVisibilityScore: 78, semanticCoverage: 80, eeatScore: 76 },
  { date: "2023-05-06", aiVisibilityScore: 82, semanticCoverage: 83, eeatScore: 80 },
  { date: "2023-05-13", aiVisibilityScore: 85, semanticCoverage: 85, eeatScore: 82 },
  { date: "2023-05-20", aiVisibilityScore: 88, semanticCoverage: 86, eeatScore: 84 },
  { date: "2023-05-27", aiVisibilityScore: 86, semanticCoverage: 84, eeatScore: 86 },
  { date: "2023-06-03", aiVisibilityScore: 90, semanticCoverage: 88, eeatScore: 87 },
];

// Sample reports list
const sampleReports = [
  { 
    id: 1, 
    name: "Monthly Performance Summary", 
    description: "Overall AI optimization performance for the previous month",
    type: "scheduled",
    frequency: "monthly",
    lastGenerated: "2023-06-01",
    format: "pdf"
  },
  { 
    id: 2, 
    name: "Schema Markup Analysis", 
    description: "Detailed overview of schema implementation and improvement opportunities",
    type: "one-time",
    frequency: "n/a",
    lastGenerated: "2023-05-15",
    format: "csv"
  },
  { 
    id: 3, 
    name: "E-E-A-T Performance", 
    description: "Analysis of experience, expertise, authoritativeness, and trustworthiness signals",
    type: "scheduled",
    frequency: "weekly",
    lastGenerated: "2023-06-03",
    format: "pdf"
  },
  { 
    id: 4, 
    name: "Competitive Benchmark", 
    description: "Comparison with top 3 competitors across all optimization metrics",
    type: "scheduled",
    frequency: "quarterly",
    lastGenerated: "2023-04-01",
    format: "pdf"
  },
  { 
    id: 5, 
    name: "Recommendation Status", 
    description: "Status and impact of implemented optimization recommendations",
    type: "scheduled",
    frequency: "bi-weekly",
    lastGenerated: "2023-05-29",
    format: "pdf"
  },
];

export default function Reports() {
  const [selectedWebsite, setSelectedWebsite] = useState<string | null>(null);
  const [reportType, setReportType] = useState<string>("all");
  const [dateRange, setDateRange] = useState<string>("30");
  
  const { data: websites, isLoading: websitesLoading } = useQuery<Website[]>({
    queryKey: ["/api/websites"],
  });

  const formattedMetricsData = sampleMetricsData.map(item => ({
    ...item,
    date: format(new Date(item.date), "MMM d"),
  }));

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto py-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Reports</h1>
              <p className="text-gray-500 dark:text-gray-400">
                Generate and view detailed AI optimization reports
              </p>
            </div>
            <div>
              <Dialog>
                <DialogTrigger asChild>
                  <Button>
                    <FileText className="mr-2 h-4 w-4" />
                    Create New Report
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[525px]">
                  <DialogHeader>
                    <DialogTitle>Create New Report</DialogTitle>
                    <DialogDescription>
                      Configure your new report settings and data to include.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <label htmlFor="report-name" className="text-sm font-medium">
                        Report Name
                      </label>
                      <Input id="report-name" placeholder="Monthly Performance Summary" />
                    </div>
                    <div className="grid gap-2">
                      <label htmlFor="report-type" className="text-sm font-medium">
                        Report Type
                      </label>
                      <Select defaultValue="performance">
                        <SelectTrigger id="report-type">
                          <SelectValue placeholder="Select report type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="performance">Performance Summary</SelectItem>
                          <SelectItem value="schema">Schema Analysis</SelectItem>
                          <SelectItem value="eeat">E-E-A-T Analysis</SelectItem>
                          <SelectItem value="competitive">Competitive Analysis</SelectItem>
                          <SelectItem value="recommendations">Recommendations</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <label htmlFor="report-website" className="text-sm font-medium">
                        Website
                      </label>
                      <Select defaultValue="all">
                        <SelectTrigger id="report-website">
                          <SelectValue placeholder="Select website" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Websites</SelectItem>
                          {websites?.map((website) => (
                            <SelectItem key={website.id} value={website.id.toString()}>
                              {website.url}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <label htmlFor="schedule-type" className="text-sm font-medium">
                        Schedule
                      </label>
                      <Select defaultValue="one-time">
                        <SelectTrigger id="schedule-type">
                          <SelectValue placeholder="Select schedule" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="one-time">One-time</SelectItem>
                          <SelectItem value="daily">Daily</SelectItem>
                          <SelectItem value="weekly">Weekly</SelectItem>
                          <SelectItem value="bi-weekly">Bi-weekly</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                          <SelectItem value="quarterly">Quarterly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <label htmlFor="report-format" className="text-sm font-medium">
                        Format
                      </label>
                      <Select defaultValue="pdf">
                        <SelectTrigger id="report-format">
                          <SelectValue placeholder="Select format" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pdf">PDF</SelectItem>
                          <SelectItem value="csv">CSV</SelectItem>
                          <SelectItem value="excel">Excel</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit">Create Report</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="md:w-1/4">
              <Select 
                value={selectedWebsite || "all"} 
                onValueChange={(value) => setSelectedWebsite(value === "all" ? null : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Websites" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Websites</SelectItem>
                  {websites?.map((website) => (
                    <SelectItem key={website.id} value={website.id.toString()}>
                      {website.url}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="md:w-1/4">
              <Select 
                value={reportType} 
                onValueChange={setReportType}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Report Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Report Types</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="one-time">One-time</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:w-1/4">
              <Select 
                value={dateRange} 
                onValueChange={setDateRange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Last 30 Days" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 Days</SelectItem>
                  <SelectItem value="30">Last 30 Days</SelectItem>
                  <SelectItem value="90">Last 90 Days</SelectItem>
                  <SelectItem value="365">Last Year</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:w-1/4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                <Input className="pl-9" placeholder="Search reports..." />
              </div>
            </div>
          </div>

          <Tabs defaultValue="list" className="space-y-4">
            <TabsList>
              <TabsTrigger value="list">Reports List</TabsTrigger>
              <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            </TabsList>
            
            <TabsContent value="list">
              <Card>
                <CardHeader>
                  <CardTitle>Available Reports</CardTitle>
                  <CardDescription>
                    View and download generated reports
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Report Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Frequency</TableHead>
                        <TableHead>Last Generated</TableHead>
                        <TableHead>Format</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sampleReports.map((report) => (
                        <TableRow key={report.id}>
                          <TableCell className="font-medium">{report.name}</TableCell>
                          <TableCell>
                            <Badge variant={report.type === "scheduled" ? "outline" : "secondary"}>
                              {report.type}
                            </Badge>
                          </TableCell>
                          <TableCell>{report.frequency}</TableCell>
                          <TableCell>{report.lastGenerated}</TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="uppercase">
                              {report.format}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="sm">
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Share2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="dashboard">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-500">
                      AI Visibility Score
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">
                      90
                      <span className="text-sm text-green-600 ml-2">+4.2%</span>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-500">
                      Semantic Coverage
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">
                      88
                      <span className="text-sm text-green-600 ml-2">+2.3%</span>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-500">
                      E-E-A-T Score
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">
                      87
                      <span className="text-sm text-green-600 ml-2">+1.1%</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <Card className="mb-4">
                <CardHeader>
                  <CardTitle>Performance Trends</CardTitle>
                  <CardDescription>
                    Key metrics over the past {dateRange} days
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart
                      data={formattedMetricsData}
                      margin={{
                        top: 5,
                        right: 30,
                        left: 20,
                        bottom: 5,
                      }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="aiVisibilityScore" 
                        stroke="#8884d8" 
                        name="AI Visibility"
                        activeDot={{ r: 8 }} 
                      />
                      <Line 
                        type="monotone" 
                        dataKey="semanticCoverage" 
                        stroke="#82ca9d" 
                        name="Semantic Coverage" 
                      />
                      <Line 
                        type="monotone" 
                        dataKey="eeatScore" 
                        stroke="#ffc658" 
                        name="E-E-A-T Score" 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Recommendation Status</CardTitle>
                    <CardDescription>
                      Implementation status of optimization recommendations
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart
                        data={[
                          { name: "Pending", value: 12 },
                          { name: "In Progress", value: 8 },
                          { name: "Completed", value: 25 },
                        ]}
                        margin={{
                          top: 5,
                          right: 30,
                          left: 20,
                          bottom: 5,
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="value" fill="#8884d8" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Schema Coverage</CardTitle>
                    <CardDescription>
                      Schema markup implementation by page type
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart
                        data={[
                          { name: "Article", value: 92 },
                          { name: "Product", value: 85 },
                          { name: "FAQ", value: 78 },
                          { name: "Review", value: 65 },
                          { name: "Video", value: 42 },
                        ]}
                        layout="vertical"
                        margin={{
                          top: 5,
                          right: 30,
                          left: 20,
                          bottom: 5,
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" domain={[0, 100]} />
                        <YAxis dataKey="name" type="category" />
                        <Tooltip />
                        <Bar dataKey="value" fill="#82ca9d" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}