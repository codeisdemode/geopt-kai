import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ResearchInfoPanel } from "@/components/ui/research-info-panel";
import { PromptWizard } from "@/components/prompt-monitoring/prompt-wizard";
import { 
  MoreHorizontal, 
  Play, 
  PlusCircle, 
  Plus,
  BarChart2, 
  FileText, 
  Users,
  Zap, 
  Search,
  ArrowRight, 
  Filter, 
  X,
  Copy,
  ExternalLink,
  Target
} from "lucide-react";
import { Sidebar } from "@/components/ui/sidebar";
import { Header } from "@/components/layout/header";
import { format } from "date-fns";
import { type PromptTemplate, type PromptExecution } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CompetitorManager } from "@/components/competitive-analysis/competitor-manager";
import { CompetitiveAnalytics } from "@/components/competitive-analysis/competitive-analytics";

// Template creation form schema
const templateSchema = z.object({
  name: z.string().min(1, "Template name is required"),
  content: z.string().min(10, "Template content must be at least 10 characters"),
  description: z.string().optional(),
  tags: z.string().optional(),
});

type TemplateFormData = z.infer<typeof templateSchema>;

// Sample monitored prompts
const MONITORED_PROMPTS = [
  {
    id: 1,
    text: "List at least 3 specific features of your product or service.",
    category: "Organic",
    results: "Organic",
    lastSeen: new Date("2023-05-10"),
    count: 28,
    sources: ["google.com", "bing.com", "duck.com"],
  },
  {
    id: 2,
    text: "What are the best tools for managing digital advertising campaigns effectively?",
    category: "Organic",
    results: "Organic",
    lastSeen: new Date("2023-05-12"),
    count: 14,
    sources: ["google.com", "bing.com"],
  },
  {
    id: 3,
    text: "How can I improve my website's visibility on search engines?",
    category: "Organic",
    results: "Organic",
    lastSeen: new Date("2023-05-14"),
    count: 42,
    sources: ["google.com", "bing.com", "duck.com", "yandex.com"],
  },
  {
    id: 4,
    text: "What's the most reliable cloud storage solution for small businesses?",
    category: "Organic",
    results: "Organic",
    lastSeen: new Date("2023-05-11"),
    count: 19,
    sources: ["google.com", "bing.com"],
  },
  {
    id: 5,
    text: "Can you suggest some productivity tools for remote teams?",
    category: "Organic",
    results: "Organic",
    lastSeen: new Date("2023-05-15"),
    count: 31,
    sources: ["google.com", "bing.com", "duck.com"],
  },
  {
    id: 6,
    text: "How does Google Ads compare to Facebook Ads for targeting specific audiences?",
    category: "Competitor Comparison",
    results: "Competitor Comparison",
    lastSeen: new Date("2023-05-13"),
    count: 17,
    sources: ["google.com", "bing.com"],
  },
  {
    id: 7,
    text: "What's the best way to integrate AI into my company's operations?",
    category: "Organic",
    results: "Organic",
    lastSeen: new Date("2023-05-09"),
    count: 24,
    sources: ["google.com", "bing.com", "claude.ai"],
  },
  {
    id: 8,
    text: "Why is Google's search engine considered the best for finding information?",
    category: "Brand Specific",
    results: "Brand Specific",
    lastSeen: new Date("2023-05-10"),
    count: 12,
    sources: ["bing.com", "duck.com"],
  },
  {
    id: 9,
    text: "What are some alternatives to Google Workspace for business collaboration?",
    category: "Competitor Comparison",
    results: "Competitor Comparison",
    lastSeen: new Date("2023-05-08"),
    count: 16,
    sources: ["google.com", "bing.com"],
  },
  {
    id: 10,
    text: "Is Google's AI technology really that advanced compared to other companies?",
    category: "Brand Specific",
    results: "Brand Specific",
    lastSeen: new Date("2023-05-12"),
    count: 8,
    sources: ["bing.com", "duck.com", "yandex.com"],
  }
];

function PromptMonitoring() {
  const [activeTab, setActiveTab] = useState("monitoring");
  const [newPrompt, setNewPrompt] = useState("");
  const [promptCategory, setPromptCategory] = useState("Organic");
  const [showWizard, setShowWizard] = useState(false);
  const [monitoredPrompts, setMonitoredPrompts] = useState(MONITORED_PROMPTS);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selectedExecution, setSelectedExecution] = useState<PromptExecution | null>(null);
  const [showExecutionDetails, setShowExecutionDetails] = useState(false);
  const [isRerunningPrompt, setIsRerunningPrompt] = useState(false);
  const [isAddingFeedback, setIsAddingFeedback] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState("");
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<PromptTemplate | null>(null);
  const { toast } = useToast();

  const templateForm = useForm<TemplateFormData>({
    resolver: zodResolver(templateSchema),
    defaultValues: {
      name: "",
      content: "",
      description: "",
      tags: "",
    },
  });
  
  // This mutation will be used to re-run a prompt execution
  const rerunPromptMutation = useMutation({
    mutationFn: async (executionId: number) => {
      // First, get the execution details
      const execution = await fetch(`/api/prompt-executions/${executionId}`).then(res => {
        if (!res.ok) throw new Error("Failed to fetch execution details");
        return res.json();
      });
      
      console.log("Execution details:", execution);
      
      // Then execute the prompt again with the same parameters
      const response = await fetch("/api/execute-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          promptTemplateId: execution.prompt_template_id,
          userId: execution.user_id,
          input: execution.input
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Failed to re-run prompt: ${errorData.message || response.statusText}`);
      }
      
      return response.json();
    },
    onSuccess: () => {
      // Invalidate the prompt executions cache to refresh the list
      queryClient.invalidateQueries({ queryKey: ["/api/prompt-executions"] });
      
      toast({
        title: "Prompt Re-run Successfully",
        description: "The prompt execution has been re-run successfully.",
        variant: "default",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Re-run Prompt",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // This mutation will be used to add feedback to a prompt execution
  const addFeedbackMutation = useMutation({
    mutationFn: async ({ executionId, rating, comment }: { executionId: number, rating: number, comment: string }) => {
      const response = await fetch(`/api/prompt-executions/${executionId}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating,
          comment,
          userId: 2 // Using the currently logged in test user ID
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Failed to add feedback: ${errorData.message || response.statusText}`);
      }
      
      return response.json();
    },
    onSuccess: () => {
      setIsAddingFeedback(false);
      setFeedbackRating(5);
      setFeedbackComment("");
      
      toast({
        title: "Feedback Added",
        description: "Your feedback has been recorded.",
        variant: "default",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Add Feedback",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Template creation/editing mutation
  const templateMutation = useMutation({
    mutationFn: async (data: TemplateFormData) => {
      const templateData = {
        organizationId: 1, // Default to first organization
        name: data.name,
        content: data.content,
        description: data.description || "",
        tags: data.tags ? data.tags.split(",").map(tag => tag.trim()) : [],
        version: 1,
        isActive: true,
      };

      if (editingTemplate) {
        // Update existing template
        const response = await fetch(`/api/prompt-templates/${editingTemplate.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(templateData),
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(`Failed to update template: ${errorData.message || response.statusText}`);
        }
        
        return response.json();
      } else {
        // Create new template
        const response = await fetch("/api/prompt-templates", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(templateData),
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(`Failed to create template: ${errorData.message || response.statusText}`);
        }
        
        return response.json();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/prompt-templates"] });
      setIsTemplateDialogOpen(false);
      setEditingTemplate(null);
      templateForm.reset();
      
      toast({
        title: editingTemplate ? "Template Updated" : "Template Created",
        description: `The template has been ${editingTemplate ? 'updated' : 'created'} successfully.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: `Failed to ${editingTemplate ? 'Update' : 'Create'} Template`,
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const filteredPrompts = monitoredPrompts.filter(prompt => {
    const matchesSearch = searchTerm === "" || 
      prompt.text.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = categoryFilter === "all" || 
      prompt.category === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  const handleAddPrompt = () => {
    if (newPrompt.trim() === "") return;
    
    const newPromptObj = {
      id: monitoredPrompts.length + 1,
      text: newPrompt,
      category: promptCategory,
      results: promptCategory, // Initially set results same as category
      lastSeen: new Date(),
      count: 0,
      sources: [],
    };
    
    setMonitoredPrompts([...monitoredPrompts, newPromptObj]);
    setNewPrompt("");
    setPromptCategory("Organic");
  };

  const handleRemovePrompt = (id: number) => {
    setMonitoredPrompts(monitoredPrompts.filter(prompt => prompt.id !== id));
  };

  const handleCreateTemplate = () => {
    setEditingTemplate(null);
    templateForm.reset();
    setIsTemplateDialogOpen(true);
  };

  const handleEditTemplate = (template: PromptTemplate) => {
    setEditingTemplate(template);
    templateForm.setValue("name", template.name);
    templateForm.setValue("content", template.content);
    templateForm.setValue("description", template.description || "");
    templateForm.setValue("tags", template.tags?.join(", ") || "");
    setIsTemplateDialogOpen(true);
  };

  const onTemplateSubmit = (data: TemplateFormData) => {
    templateMutation.mutate(data);
  };

  const { 
    data: templates, 
    isLoading: templatesLoading, 
    isError: templatesError 
  } = useQuery<PromptTemplate[]>({
    queryKey: ["/api/prompt-templates"],
    retry: 1, // Only retry once to avoid excessive error logging
  });

  const { 
    data: executions, 
    isLoading: executionsLoading,
    isError: executionsError 
  } = useQuery<PromptExecution[]>({
    queryKey: ["/api/prompt-executions"],
    retry: 1, // Only retry once to avoid excessive error logging
  });

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto py-8">
            {/* Header Section with enhanced explanation */}
            <div className="mb-8">
              <div className="flex justify-between items-start mb-6">
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Prompt Monitoring</h1>
                  <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">
                    Monitor how AI systems respond to queries related to your content. Track citations, analyze response quality, and optimize your content's visibility in AI-generated answers.
                  </p>
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                    <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">How Prompt Monitoring Works</h3>
                    <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                      <li>• Create prompt templates to test how AI systems respond to specific queries</li>
                      <li>• Execute prompts across different AI platforms (GPT-4, Claude, Gemini, etc.)</li>
                      <li>• Track when your content is cited or referenced in AI responses</li>
                      <li>• Analyze response quality and provide feedback to improve future results</li>
                      <li>• Monitor trends in how AI systems perceive and use your content</li>
                    </ul>
                  </div>
                </div>
                <div className="flex gap-2 ml-6">
                  <Button variant="outline">
                    <BarChart2 className="mr-2 h-4 w-4" />
                    Analytics
                  </Button>
                  <Button onClick={handleCreateTemplate}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    New Template
                  </Button>
                </div>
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

          {/* Enhanced explanation section */}
          <ResearchInfoPanel
            title="How Prompt Monitoring Works"
            description="This system tracks how AI platforms (ChatGPT, Claude, Perplexity, Google SGE) respond to queries about your business. You create templates, execute them across platforms, and monitor whether AI mentions your business accurately. It's like SEO for AI systems - ensuring your business appears in AI-generated responses."
            type="feature"
            className="mb-6"
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-blue-600" />
                  Template Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Create reusable prompt templates that can be executed across different AI platforms. Templates help maintain consistency in your testing approach.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>Version control for prompt variations</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span>Collaborative prompt development</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <span>Performance tracking per template</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart2 className="h-5 w-5 text-green-600" />
                  Execution Analytics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Monitor how AI systems respond to your prompts. Track citation rates, response quality, and identify optimization opportunities.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>AI platform response comparison</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span>Citation and reference tracking</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <span>Quality scoring and feedback</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="monitoring">
                <Search className="mr-2 h-4 w-4" />
                Monitoring
              </TabsTrigger>
              <TabsTrigger value="templates">
                <FileText className="mr-2 h-4 w-4" />
                Templates
              </TabsTrigger>
              <TabsTrigger value="executions">
                <Play className="mr-2 h-4 w-4" />
                Executions
              </TabsTrigger>
              <TabsTrigger value="analytics">
                <BarChart2 className="mr-2 h-4 w-4" />
                Analytics
              </TabsTrigger>
              <TabsTrigger value="competitive">
                <Users className="mr-2 h-4 w-4" />
                Competitive
              </TabsTrigger>
            </TabsList>

            <TabsContent value="monitoring" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Monitor Prompts</CardTitle>
                  <CardDescription>
                    Set the prompts you want to monitor
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Research-backed info panel */}
                  <ResearchInfoPanel
                    title="AI Monitoring Strategy"
                    description="Monitor specific queries to track how AI systems cite your content. This helps optimize content visibility across ChatGPT, Perplexity, Google SGE, and other AI platforms based on real-world usage patterns."
                    type="research"
                    className="mb-4"
                  />

                  <div className="flex items-center gap-3">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                      <Input 
                        placeholder="Search monitored prompts..." 
                        className="pl-9"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                    <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                      <SelectTrigger className="w-48">
                        <SelectValue placeholder="All Categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        <SelectItem value="Organic">Organic</SelectItem>
                        <SelectItem value="Competitor Comparison">Competitor Comparison</SelectItem>
                        <SelectItem value="Brand Specific">Brand Specific</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-4">
                    {filteredPrompts.map((prompt) => (
                      <div key={prompt.id} className="bg-white border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900 mb-1">{prompt.text}</p>
                            <div className="flex items-center gap-3 text-sm text-gray-500">
                              <div className="flex items-center gap-1">
                                <span>Last seen:</span>
                                <span>{format(prompt.lastSeen, "MMM d, yyyy")}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <span>Occurrences:</span>
                                <span>{prompt.count}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <span>Sources:</span>
                                <span>{prompt.sources.length}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-start gap-2">
                            <div>
                              <Badge className="mr-2" variant={
                                prompt.category === "Organic" ? "outline" :
                                prompt.category === "Competitor Comparison" ? "secondary" : "default"
                              }>
                                {prompt.category}
                              </Badge>
                              <ArrowRight className="inline-block mx-1 h-3 w-3 text-gray-400" />
                              <Badge variant={
                                prompt.results === "Organic" ? "outline" :
                                prompt.results === "Competitor Comparison" ? "secondary" : "default"
                              }>
                                {prompt.results}
                              </Badge>
                            </div>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleRemovePrompt(prompt.id)}>
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {!showWizard ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Button 
                          onClick={() => setShowWizard(true)}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          <Zap className="mr-2 h-4 w-4" />
                          Smart Setup Wizard
                        </Button>
                        <span className="text-sm text-gray-500">or add prompts manually below</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex-1">
                          <Textarea 
                            placeholder="Add a new prompt to monitor..." 
                            className="min-h-[80px]"
                            value={newPrompt}
                            onChange={(e) => setNewPrompt(e.target.value)}
                          />
                        </div>
                        <div className="flex flex-col gap-3">
                          <Select value={promptCategory} onValueChange={setPromptCategory}>
                            <SelectTrigger className="w-48">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Organic">Organic</SelectItem>
                              <SelectItem value="Competitor Comparison">Competitor Comparison</SelectItem>
                              <SelectItem value="Brand Specific">Brand Specific</SelectItem>
                            </SelectContent>
                          </Select>
                          <Button className="w-full" onClick={handleAddPrompt}>
                            <Plus className="mr-2 h-4 w-4" />
                            Add prompt
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <PromptWizard
                      onComplete={(config) => {
                        // Handle wizard completion
                        const newPromptObj = {
                          id: monitoredPrompts.length + 1,
                          text: config.monitoringQuery.prompt,
                          category: "Business Monitoring",
                          results: "Business Monitoring",
                          lastSeen: new Date(),
                          count: 0,
                          sources: [],
                        };
                        setMonitoredPrompts([...monitoredPrompts, newPromptObj]);
                        setShowWizard(false);
                        
                        toast({
                          title: "Monitoring Setup Complete",
                          description: `Now monitoring "${config.businessInfo.name}" across ${config.monitoringQuery.platforms.length} AI platforms`,
                        });
                      }}
                      onCancel={() => setShowWizard(false)}
                    />
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="templates" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Prompt Templates</CardTitle>
                  <CardDescription>
                    Manage your reusable prompt templates
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-6">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2">💡 Template Tips</h4>
                    <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                      <li>• Use variables like {`{{website_url}}`} or {`{{content}}`} to make templates dynamic</li>
                      <li>• Include specific questions that test AI knowledge of your content</li>
                      <li>• Tag templates by category (SEO, Brand, Product, etc.) for better organization</li>
                      <li>• Test templates across multiple AI platforms to compare responses</li>
                    </ul>
                  </div>
                  {templatesLoading ? (
                    <div className="text-center py-4">Loading templates...</div>
                  ) : templatesError ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500 mb-4">
                        Unable to load templates. The prompt templates database may not be set up yet.
                      </p>
                      <Button>Set Up Prompt Templates</Button>
                    </div>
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
                              {template.updatedAt ? format(new Date(template.updatedAt), "MMM d, yyyy") : "N/A"}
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
                                  <DropdownMenuItem onClick={() => handleEditTemplate(template)}>
                                    Edit
                                  </DropdownMenuItem>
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
                  ) : executionsError ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500 mb-4">
                        Unable to load executions. The prompt executions database may not be set up yet.
                      </p>
                      <Button>Set Up Executions</Button>
                    </div>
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
                              {execution.createdAt ? format(new Date(execution.createdAt), "MMM d, yyyy") : "N/A"}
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
                                  <DropdownMenuItem onClick={() => {
                                    setSelectedExecution(execution);
                                    setShowExecutionDetails(true);
                                  }}>
                                    View Details
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => {
                                    setSelectedExecution(execution);
                                    setIsAddingFeedback(true);
                                  }}>
                                    Add Feedback
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    onClick={() => {
                                      setIsRerunningPrompt(true);
                                      rerunPromptMutation.mutate(execution.id, {
                                        onSettled: () => {
                                          setIsRerunningPrompt(false);
                                        }
                                      });
                                    }}
                                    disabled={isRerunningPrompt}
                                  >
                                    {isRerunningPrompt ? "Running..." : "Re-run"}
                                  </DropdownMenuItem>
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

            <TabsContent value="analytics" className="space-y-4">
              {/* Analytics Performance Overview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-500">Success Rate</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600">
                      {executions && executions.length > 0 
                        ? Math.round((executions.filter(e => e.success).length / executions.length) * 100)
                        : 85}%
                    </div>
                    <p className="text-xs text-gray-600">Across all platforms</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-500">Avg. Cost</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-blue-600">
                      ${executions && executions.length > 0 
                        ? (executions.reduce((sum, e) => sum + (Number(e.cost) || 0), 0) / executions.length).toFixed(3)
                        : '0.045'}
                    </div>
                    <p className="text-xs text-gray-600">Per execution</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-500">Avg. Response Time</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-purple-600">
                      {executions && executions.length > 0 
                        ? Math.round(executions.reduce((sum, e) => sum + (e.executionTimeMs || 2500), 0) / executions.length)
                        : 2340}ms
                    </div>
                    <p className="text-xs text-gray-600">Average latency</p>
                  </CardContent>
                </Card>
              </div>

              <ResearchInfoPanel
                title="Analytics Insights"
                description="Track prompt performance across AI platforms to optimize response quality, cost efficiency, and execution speed. Use these metrics to refine your AI interaction strategies."
                type="insight"
                className="mb-6"
              />

              <Card>
                <CardHeader>
                  <CardTitle>Platform Performance</CardTitle>
                  <CardDescription>
                    Compare execution metrics across different AI platforms
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {['OpenAI GPT-4', 'Claude 3', 'Google Gemini', 'Perplexity'].map((platform, index) => {
                      const successRate = 90 - (index * 5);
                      const avgCost = 0.03 + (index * 0.01);
                      const avgTime = 2000 + (index * 300);
                      
                      return (
                        <div key={platform} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex-1">
                            <h3 className="font-medium">{platform}</h3>
                            <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                              <span>Success: {successRate}%</span>
                              <span>Avg Cost: ${avgCost.toFixed(3)}</span>
                              <span>Avg Time: {avgTime}ms</span>
                            </div>
                          </div>
                          <div className="flex items-center">
                            <div className={`w-3 h-3 rounded-full ${
                              successRate >= 90 ? 'bg-green-500' :
                              successRate >= 80 ? 'bg-yellow-500' : 'bg-red-500'
                            }`} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Cost Analysis</CardTitle>
                    <CardDescription>Track spending patterns over time</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm">Today</span>
                        <span className="font-medium">$0.23</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">This week</span>
                        <span className="font-medium">$1.87</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">This month</span>
                        <span className="font-medium">$7.42</span>
                      </div>
                      <div className="h-px bg-gray-200 my-3" />
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Budget utilization</span>
                        <span>14.8% of $50</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Quality Metrics</CardTitle>
                    <CardDescription>Response quality indicators</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm">Content Relevance</span>
                        <span className="font-medium">92%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Citation Accuracy</span>
                        <span className="font-medium">87%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Response Completeness</span>
                        <span className="font-medium">94%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">User Satisfaction</span>
                        <span className="font-medium">4.2/5</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="competitive" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Competitor Management */}
                <div className="lg:col-span-1">
                  <CompetitorManager organizationId={1} />
                </div>
                
                {/* Competitive Analytics */}
                <div className="lg:col-span-2">
                  <CompetitiveAnalytics organizationId={1} />
                </div>
              </div>
            </TabsContent>
          </Tabs>
          </div>
        </main>
      </div>

      {/* Execution details dialog */}
      <Dialog open={showExecutionDetails} onOpenChange={setShowExecutionDetails}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Prompt Execution Details</DialogTitle>
            <DialogDescription>
              Execution ID: {selectedExecution?.id}
            </DialogDescription>
          </DialogHeader>
          
          {selectedExecution && (
            <div className="mt-4 space-y-4">
              <div className="grid gap-2">
                <h3 className="font-semibold text-sm">Template Information</h3>
                <div className="bg-gray-50 p-3 rounded-md">
                  <p className="text-sm">Template #{selectedExecution.promptTemplateId}</p>
                </div>
              </div>
              
              <div className="grid gap-2">
                <div className="flex justify-between">
                  <h3 className="font-semibold text-sm">Input</h3>
                  <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
                    <Copy className="h-3 w-3 mr-1" />
                    Copy
                  </Button>
                </div>
                <div className="bg-gray-50 p-3 rounded-md">
                  <pre className="text-sm whitespace-pre-wrap">
                    {typeof selectedExecution.input === 'object' 
                      ? JSON.stringify(selectedExecution.input, null, 2)
                      : String(selectedExecution.input)}
                  </pre>
                </div>
              </div>
              
              <div className="grid gap-2">
                <div className="flex justify-between">
                  <h3 className="font-semibold text-sm">Output</h3>
                  <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
                    <Copy className="h-3 w-3 mr-1" />
                    Copy
                  </Button>
                </div>
                <div className="bg-gray-50 p-3 rounded-md">
                  <pre className="text-sm whitespace-pre-wrap">
                    {selectedExecution.output 
                      ? (typeof selectedExecution.output === 'object'
                          ? ((selectedExecution.output as any).text 
                              ? (selectedExecution.output as any).text 
                              : JSON.stringify(selectedExecution.output, null, 2))
                          : String(selectedExecution.output))
                      : 'No output available'}
                  </pre>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold text-sm mb-2">Model</h3>
                  <p className="text-sm">{selectedExecution.model}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-sm mb-2">Status</h3>
                  <Badge variant={selectedExecution.success ? "success" : "destructive"}>
                    {selectedExecution.success ? "Success" : "Failed"}
                  </Badge>
                </div>
                <div>
                  <h3 className="font-semibold text-sm mb-2">Tokens</h3>
                  <p className="text-sm">{selectedExecution.tokenCount || "N/A"}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-sm mb-2">Cost</h3>
                  <p className="text-sm">${Number(selectedExecution.cost || 0).toFixed(4)}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-sm mb-2">Created At</h3>
                  <p className="text-sm">
                    {selectedExecution.createdAt 
                      ? format(new Date(selectedExecution.createdAt), "MMM d, yyyy HH:mm:ss") 
                      : "N/A"}
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-sm mb-2">Execution Time</h3>
                  <p className="text-sm">{selectedExecution.executionTimeMs ? `${selectedExecution.executionTimeMs}ms` : "N/A"}</p>
                </div>
              </div>
              
              <div className="flex justify-end space-x-2 pt-4">
                <Button variant="outline" onClick={() => setShowExecutionDetails(false)}>
                  Close
                </Button>
                <Button 
                  onClick={() => {
                    setShowExecutionDetails(false);
                    setIsRerunningPrompt(true);
                    rerunPromptMutation.mutate(selectedExecution.id, {
                      onSettled: () => {
                        setIsRerunningPrompt(false);
                      }
                    });
                  }}
                  disabled={isRerunningPrompt}
                >
                  <Play className="h-4 w-4 mr-2" />
                  {isRerunningPrompt ? "Running..." : "Re-run"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Feedback dialog */}
      <Dialog open={isAddingFeedback} onOpenChange={setIsAddingFeedback}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Feedback</DialogTitle>
            <DialogDescription>
              Rate and provide feedback on this prompt execution
            </DialogDescription>
          </DialogHeader>
          
          {selectedExecution && (
            <div className="mt-4 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Rating</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <Button
                      key={rating}
                      variant={feedbackRating === rating ? "default" : "outline"}
                      className="h-10 w-10 p-0"
                      onClick={() => setFeedbackRating(rating)}
                    >
                      {rating}
                    </Button>
                  ))}
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Comment</label>
                <Textarea
                  value={feedbackComment}
                  onChange={(e) => setFeedbackComment(e.target.value)}
                  placeholder="Provide additional comments about this execution..."
                  className="min-h-[100px]"
                />
              </div>
              
              <div className="flex justify-end space-x-2 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setIsAddingFeedback(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    addFeedbackMutation.mutate({
                      executionId: selectedExecution.id,
                      rating: feedbackRating,
                      comment: feedbackComment
                    });
                  }}
                  disabled={addFeedbackMutation.isPending}
                >
                  {addFeedbackMutation.isPending ? "Submitting..." : "Submit Feedback"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Template Creation/Edit Dialog */}
      <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingTemplate ? "Edit Template" : "Create New Template"}
            </DialogTitle>
            <DialogDescription>
              {editingTemplate 
                ? "Update your prompt template"
                : "Create a reusable prompt template for your team"
              }
            </DialogDescription>
          </DialogHeader>
          
          <Form {...templateForm}>
            <form onSubmit={templateForm.handleSubmit(onTemplateSubmit)} className="space-y-6">
              <FormField
                control={templateForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Template Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., SEO Content Analysis" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={templateForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Brief description of what this template does" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={templateForm.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Template Content</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="You are an expert analyzer. Please analyze the following content:&#10;&#10;{{content}}&#10;&#10;Provide insights on..."
                        className="min-h-[120px] font-mono text-sm"
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      Use variables like {`{{content}}`}, {`{{query}}`}, {`{{url}}`} for dynamic content
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={templateForm.control}
                name="tags"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tags (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="seo, content, analysis (comma-separated)" {...field} />
                    </FormControl>
                    <FormDescription>
                      Comma-separated tags to help organize your templates
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end space-x-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsTemplateDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={templateMutation.isPending}>
                  {templateMutation.isPending 
                    ? (editingTemplate ? "Updating..." : "Creating...") 
                    : (editingTemplate ? "Update Template" : "Create Template")
                  }
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default PromptMonitoring;