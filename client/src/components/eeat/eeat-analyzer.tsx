import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Website } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { analyzeEEAT } from "@/lib/openai";
import { validateUrl, normalizeUrl } from "@/lib/crawler";
import { RiAlertLine } from "react-icons/ri";

const formSchema = z.object({
  websiteId: z.string().min(1, "Please select a website"),
  url: z.string().refine(
    (url) => !url || validateUrl(normalizeUrl(url)),
    "Please enter a valid URL or leave empty to analyze the homepage"
  ),
});

type EeatAnalyzerProps = {
  websites: Website[];
  initialWebsiteId: number | null;
  onWebsiteSelect?: (websiteId: number | null) => void;
  onAnalysisComplete?: (result: any, url: string) => void;
};

export function EeatAnalyzer({ 
  websites, 
  initialWebsiteId, 
  onWebsiteSelect,
  onAnalysisComplete 
}: EeatAnalyzerProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      websiteId: initialWebsiteId?.toString() || "",
      url: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: { url: string; websiteId: number }) => {
      return analyzeEEAT(data.url, data.websiteId);
    },
    onSuccess: (data, variables) => {
      toast({
        title: "Analysis completed",
        description: "E-E-A-T analysis has been completed successfully.",
      });
      
      if (onAnalysisComplete) {
        onAnalysisComplete(data, variables.url);
      }
      
      setIsAnalyzing(false);
    },
    onError: (error) => {
      toast({
        title: "Analysis failed",
        description: `There was an error analyzing E-E-A-T factors: ${error instanceof Error ? error.message : "Unknown error"}`,
        variant: "destructive",
      });
      setIsAnalyzing(false);
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    setIsAnalyzing(true);
    
    const selectedWebsite = websites.find(
      (website) => website.id.toString() === values.websiteId
    );
    
    if (!selectedWebsite) {
      toast({
        title: "Website not found",
        description: "Please select a valid website.",
        variant: "destructive",
      });
      setIsAnalyzing(false);
      return;
    }
    
    // Use the provided URL or default to the website URL
    const urlToAnalyze = values.url ? values.url : selectedWebsite.url;
    
    mutation.mutate({
      url: urlToAnalyze,
      websiteId: parseInt(values.websiteId),
    });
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
                Leave blank to analyze the homepage or enter a specific page URL
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Alert variant="default" className="bg-blue-50 border-blue-200">
          <RiAlertLine className="h-4 w-4" />
          <AlertTitle>About E-E-A-T Analysis</AlertTitle>
          <AlertDescription>
            This tool will analyze your content for signals of Experience, Expertise, Authoritativeness, and Trustworthiness that AI systems use to evaluate quality.
          </AlertDescription>
        </Alert>

        <div className="flex justify-end">
          <Button type="submit" disabled={isAnalyzing}>
            {isAnalyzing ? "Analyzing E-E-A-T..." : "Analyze E-E-A-T"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
