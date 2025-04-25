import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Lightbulb, Brain } from 'lucide-react';
import { generateRecommendations } from '@/lib/openai';
import { toast } from '@/hooks/use-toast';
import type { Website, Recommendation } from '@/types';

interface RecommendationGeneratorProps {
  website: Website;
  className?: string;
}

export function RecommendationGenerator({ website, className }: RecommendationGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [newRecommendations, setNewRecommendations] = useState<Recommendation[]>([]);
  const queryClient = useQueryClient();

  const handleGenerateRecommendations = async () => {
    if (isGenerating) return;
    
    setIsGenerating(true);
    setNewRecommendations([]);
    
    try {
      const recommendations = await generateRecommendations(website.id);
      
      setNewRecommendations(recommendations);
      
      if (recommendations.length === 0) {
        toast({
          title: 'No new recommendations',
          description: 'No new recommendations could be generated. Try improving your website data first.',
          variant: 'default',
        });
      } else {
        toast({
          title: 'Recommendations generated',
          description: `${recommendations.length} new recommendations have been generated.`,
          variant: 'default',
        });
        
        // Invalidate the recommendations query to refresh the list
        queryClient.invalidateQueries({ queryKey: [`/api/websites/${website.id}/recommendations`] });
      }
    } catch (error) {
      console.error('Failed to generate recommendations:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate recommendations. Please try again later.',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };
  
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Brain className="mr-2 h-5 w-5 text-blue-500" />
          AI Recommendation Generator
        </CardTitle>
        <CardDescription>
          Generate actionable recommendations to improve your website's performance in AI search engines.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <p className="text-sm text-gray-600">
            Our AI will analyze your website data and generate tailored recommendations to improve:
          </p>
          <ul className="list-disc list-inside text-sm text-gray-600 ml-4 space-y-1">
            <li>Schema markup implementation</li>
            <li>E-E-A-T signals and content quality</li>
            <li>AI visibility and semantic coverage</li>
            <li>Technical optimization for AI engines</li>
          </ul>
          
          {newRecommendations.length > 0 && (
            <Alert className="mt-4 bg-green-50 border-green-200">
              <Lightbulb className="h-4 w-4 text-green-500" />
              <AlertDescription>
                Generated {newRecommendations.length} new recommendations. View them in your recommendations list.
              </AlertDescription>
            </Alert>
          )}
        </div>
      </CardContent>
      <CardFooter>
        <Button 
          onClick={handleGenerateRecommendations} 
          disabled={isGenerating}
          className="w-full"
        >
          {isGenerating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating Recommendations...
            </>
          ) : (
            <>
              <Lightbulb className="mr-2 h-4 w-4" />
              Generate AI Recommendations
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}