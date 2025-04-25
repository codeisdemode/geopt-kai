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
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Play, PlusCircle, BarChart2, FileText, Users } from "lucide-react";
import { Sidebar } from "@/components/ui/sidebar";
import { format } from "date-fns";
import { type PromptTemplate, type PromptExecution } from "@shared/schema";

export default function PromptMonitoring() {
  const [activeTab, setActiveTab] = useState("templates");

  const { data: templates, isLoading: templatesLoading } = useQuery<PromptTemplate[]>({
    queryKey: ["/api/prompt-templates"],
  });

  const { data: executions, isLoading: executionsLoading } = useQuery<PromptExecution[]>({
    queryKey: ["/api/prompt-executions"],
  });

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <div className="container mx-auto py-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Prompt Monitoring</h1>
              <p className="text-gray-500 dark:text-gray-400">
                Track, analyze, and optimize your AI prompts
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline">
                <BarChart2 className="mr-2 h-4 w-4" />
                Analytics
              </Button>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                New Template
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Total Templates
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {templatesLoading ? "..." : templates?.length || 0}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Executions (30d)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {executionsLoading ? "..." : executions?.length || 0}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Avg. Rating
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">4.3</div>
              </CardContent>
            </Card>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="templates">
                <FileText className="mr-2 h-4 w-4" />
                Templates
              </TabsTrigger>
              <TabsTrigger value="executions">
                <Play className="mr-2 h-4 w-4" />
                Executions
              </TabsTrigger>
              <TabsTrigger value="experiments">
                <BarChart2 className="mr-2 h-4 w-4" />
                Experiments
              </TabsTrigger>
            </TabsList>

            <TabsContent value="templates" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Prompt Templates</CardTitle>
                  <CardDescription>
                    Manage your reusable prompt templates
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {templatesLoading ? (
                    <div className="text-center py-4">Loading templates...</div>
                  ) : templates && templates.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Tags</TableHead>
                          <TableHead>Version</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Last Updated</TableHead>
                          <TableHead className="w-[50px]"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {templates.map((template) => (
                          <TableRow key={template.id}>
                            <TableCell className="font-medium">{template.name}</TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {template.tags?.map((tag, i) => (
                                  <Badge key={i} variant="outline">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            </TableCell>
                            <TableCell>v{template.version}</TableCell>
                            <TableCell>
                              <Badge variant={template.isActive ? "success" : "secondary"}>
                                {template.isActive ? "Active" : "Inactive"}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {format(new Date(template.updatedAt), "MMM d, yyyy")}
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" className="h-8 w-8 p-0">
                                    <span className="sr-only">Open menu</span>
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem>Edit</DropdownMenuItem>
                                  <DropdownMenuItem>Duplicate</DropdownMenuItem>
                                  <DropdownMenuItem>Execute</DropdownMenuItem>
                                  <DropdownMenuItem>Delete</DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-500 mb-4">No prompt templates found</p>
                      <Button>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Create Template
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="executions" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Prompt Executions</CardTitle>
                  <CardDescription>
                    View and analyze your prompt execution history
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {executionsLoading ? (
                    <div className="text-center py-4">Loading executions...</div>
                  ) : executions && executions.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Template</TableHead>
                          <TableHead>Model</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Tokens</TableHead>
                          <TableHead>Cost</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead className="w-[50px]"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {executions.map((execution) => (
                          <TableRow key={execution.id}>
                            <TableCell className="font-medium">
                              Template #{execution.promptTemplateId}
                            </TableCell>
                            <TableCell>{execution.model}</TableCell>
                            <TableCell>
                              <Badge variant={execution.success ? "success" : "destructive"}>
                                {execution.success ? "Success" : "Failed"}
                              </Badge>
                            </TableCell>
                            <TableCell>{execution.tokenCount || "N/A"}</TableCell>
                            <TableCell>
                              ${Number(execution.cost || 0).toFixed(4)}
                            </TableCell>
                            <TableCell>
                              {format(new Date(execution.createdAt), "MMM d, yyyy")}
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" className="h-8 w-8 p-0">
                                    <span className="sr-only">Open menu</span>
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem>View Details</DropdownMenuItem>
                                  <DropdownMenuItem>Add Feedback</DropdownMenuItem>
                                  <DropdownMenuItem>Re-run</DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-500 mb-4">No execution history found</p>
                      <Button>Execute a Prompt</Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="experiments" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>A/B Experiments</CardTitle>
                  <CardDescription>
                    Test and compare different prompt variants
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <p className="text-gray-500 mb-4">No active experiments found</p>
                    <Button>
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Create Experiment
                    </Button>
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