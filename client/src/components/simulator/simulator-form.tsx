import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Website, Simulation, RunSimulationFormData } from "@/types";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { simulateAIResponse } from "@/lib/openai";
import { useLocation } from "wouter";

const formSchema = z.object({
  websiteId: z.string().min(1, "Please select a website"),
  query: z.string().min(3, "Query must be at least 3 characters"),
  platform: z.string().min(1, "Please select a platform"),
  url: z.string().optional(),
});

type SimulatorFormProps = {
  websites: Website[];
  onWebsiteSelect?: (websiteId: number | null) => void;
  onSimulationComplete?: (simulation: Simulation) => void;
};

export function SimulatorForm({ websites, onWebsiteSelect, onSimulationComplete }: SimulatorFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  // Get websiteId from URL if present
  const urlParams = new URLSearchParams(window.location.search);
  const websiteIdFromUrl = urlParams.get("websiteId");

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      websiteId: websiteIdFromUrl || "",
      query: "",
      platform: "",
      url: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: RunSimulationFormData) => {
      return simulateAIResponse(data);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/websites", Number(form.getValues().websiteId), "simulations"] });
      
      toast({
        title: "Simulation completed",
        description: "The AI simulation has been completed successfully.",
      });
      
      if (onSimulationComplete) {
        onSimulationComplete(data);
      }
      
      setIsLoading(false);
    },
    onError: (error) => {
      toast({
        title: "Simulation failed",
        description: `There was an error running the simulation: ${error instanceof Error ? error.message : "Unknown error"}`,
        variant: "destructive",
      });
      setIsLoading(false);
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    
    const data: RunSimulationFormData = {
      websiteId: Number(values.websiteId),
      query: values.query,
      platform: values.platform,
      ...(values.url && { url: values.url }),
    };
    
    mutation.mutate(data);
  }

  const handleWebsiteChange = (value: string) => {
    form.setValue("websiteId", value);
    if (onWebsiteSelect) {
      onWebsiteSelect(value ? Number(value) : null);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="websiteId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Website</FormLabel>
              <Select
                onValueChange={(value) => handleWebsiteChange(value)}
                defaultValue={field.value}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a website" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {websites.map((website) => (
                    <SelectItem key={website.id} value={website.id.toString()}>
                      {website.url}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormDescription>
                Select a website you want to analyze
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="query"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Search Query</FormLabel>
              <FormControl>
                <Input
                  placeholder="E.g., Best gadgets for home office setup"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Enter a search query that is relevant to your website content
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="platform"
          render={({ field }) => (
            <FormItem>
              <FormLabel>AI Platform</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a platform" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="OpenAI GPT-4o">OpenAI GPT-4o</SelectItem>
                  <SelectItem value="OpenAI o3">OpenAI o3 Advanced</SelectItem>
                  <SelectItem value="Google SGE">Google SGE</SelectItem>
                  <SelectItem value="Bing Chat">Bing Chat</SelectItem>
                  <SelectItem value="Perplexity">Perplexity AI</SelectItem>
                </SelectContent>
              </Select>
              <FormDescription>
                Select which AI platform you want to simulate
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="url"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Specific URL (Optional)</FormLabel>
              <FormControl>
                <Input
                  placeholder="https://example.com/specific-page"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Optionally specify a page URL to focus the simulation
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end">
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Running Simulation..." : "Run Simulation"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
