import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/ui/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SimulatorForm } from "@/components/simulator/simulator-form";
import { SimulationResult } from "@/components/simulator/simulation-result";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Website, Simulation } from "@/types";

export default function Simulator() {
  const [selectedWebsiteId, setSelectedWebsiteId] = useState<number | null>(null);
  const [completedSimulation, setCompletedSimulation] = useState<Simulation | null>(null);

  // Fetch websites data
  const { data: websites = [] } = useQuery<Website[]>({
    queryKey: ["/api/websites"],
  });

  // Fetch past simulations if a website is selected
  const { data: simulations = [] } = useQuery<Simulation[]>({
    queryKey: ["/api/websites", selectedWebsiteId, "simulations"],
    queryFn: async () => {
      if (!selectedWebsiteId) return [];
      const response = await fetch(`/api/websites/${selectedWebsiteId}/simulations`);
      if (!response.ok) throw new Error("Failed to fetch simulations");
      return response.json();
    },
    enabled: !!selectedWebsiteId,
  });

  const handleSimulationComplete = (simulation: Simulation) => {
    setCompletedSimulation(simulation);
  };

  return (
    <div className="min-h-screen flex">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header />
        
        <main className="flex-1 overflow-auto p-4 md:p-6 bg-gray-50">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold text-gray-900">AI Simulator</h1>
            <p className="text-gray-600 mt-1">
              Simulate how AI search engines and assistants interpret your content
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Run AI Simulation</CardTitle>
                <CardDescription>
                  Test how your content would appear in AI-generated responses
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SimulatorForm 
                  websites={websites} 
                  onWebsiteSelect={setSelectedWebsiteId}
                  onSimulationComplete={handleSimulationComplete}
                />
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>How It Works</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex gap-3">
                      <div className="flex-none w-8 h-8 rounded-full bg-primary-500 bg-opacity-10 text-primary-500 flex items-center justify-center">
                        <i className="ri-number-1"></i>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">Choose a Website</h4>
                        <p className="text-sm text-gray-500">Select a website you've added to Geopt</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="flex-none w-8 h-8 rounded-full bg-primary-500 bg-opacity-10 text-primary-500 flex items-center justify-center">
                        <i className="ri-number-2"></i>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">Enter a Query</h4>
                        <p className="text-sm text-gray-500">Type a search query related to your content</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="flex-none w-8 h-8 rounded-full bg-primary-500 bg-opacity-10 text-primary-500 flex items-center justify-center">
                        <i className="ri-number-3"></i>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">Select Platform</h4>
                        <p className="text-sm text-gray-500">Choose which AI platform to simulate</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="flex-none w-8 h-8 rounded-full bg-primary-500 bg-opacity-10 text-primary-500 flex items-center justify-center">
                        <i className="ri-number-4"></i>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">View Results</h4>
                        <p className="text-sm text-gray-500">Get insights on how your content performs</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {completedSimulation && (
                <Card>
                  <CardHeader>
                    <CardTitle>Latest Simulation</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <SimulationResult simulation={completedSimulation} />
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {selectedWebsiteId && simulations.length > 0 && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Past Simulations</CardTitle>
                <CardDescription>
                  Review previous AI simulation results
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="all">
                  <TabsList className="mb-4">
                    <TabsTrigger value="all">All Platforms</TabsTrigger>
                    <TabsTrigger value="openai">OpenAI</TabsTrigger>
                    <TabsTrigger value="o3">o3 Advanced</TabsTrigger>
                    <TabsTrigger value="google">Google SGE</TabsTrigger>
                    <TabsTrigger value="bing">Bing Chat</TabsTrigger>
                    <TabsTrigger value="perplexity">Perplexity</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="all" className="space-y-4">
                    {simulations.map((simulation) => (
                      <SimulationResult key={simulation.id} simulation={simulation} />
                    ))}
                  </TabsContent>
                  
                  <TabsContent value="openai" className="space-y-4">
                    {simulations
                      .filter((sim) => sim.platform.toLowerCase().includes("openai") && !sim.platform.toLowerCase().includes("o3"))
                      .map((simulation) => (
                        <SimulationResult key={simulation.id} simulation={simulation} />
                      ))}
                  </TabsContent>
                  
                  <TabsContent value="o3" className="space-y-4">
                    {simulations
                      .filter((sim) => sim.platform.toLowerCase().includes("o3"))
                      .map((simulation) => (
                        <SimulationResult key={simulation.id} simulation={simulation} />
                      ))}
                  </TabsContent>
                  
                  <TabsContent value="google" className="space-y-4">
                    {simulations
                      .filter((sim) => sim.platform.toLowerCase().includes("google"))
                      .map((simulation) => (
                        <SimulationResult key={simulation.id} simulation={simulation} />
                      ))}
                  </TabsContent>
                  
                  <TabsContent value="bing" className="space-y-4">
                    {simulations
                      .filter((sim) => sim.platform.toLowerCase().includes("bing"))
                      .map((simulation) => (
                        <SimulationResult key={simulation.id} simulation={simulation} />
                      ))}
                  </TabsContent>
                  
                  <TabsContent value="perplexity" className="space-y-4">
                    {simulations
                      .filter((sim) => sim.platform.toLowerCase().includes("perplexity"))
                      .map((simulation) => (
                        <SimulationResult key={simulation.id} simulation={simulation} />
                      ))}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
