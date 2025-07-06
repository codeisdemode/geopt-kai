import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  TrendingDown, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  BarChart3, 
  Target,
  Clock,
  Zap
} from "lucide-react";

interface MathematicalAnalysisProps {
  analysis: {
    relevanceDecay: {
      currentRelevance: number;
      decayRate: number;
      daysToThreshold: number;
      recommendedRefreshFrequency: number;
    };
    visibilityRisk: {
      currentState: 'visible' | 'latent' | 'forgotten';
      riskLevel: 'low' | 'medium' | 'high';
      timeToDecay: number;
      transitionProbability: number;
    };
    retrievalProbability: {
      averageScore: number;
      confidenceRange: [number, number];
      optimizationPotential: number;
    };
    controlRecommendations: {
      contentUpdateFrequency: number;
      prCampaignIntensity: number;
      expectedImprovement: number;
      timeToTarget: number;
    };
  };
}

export function MathematicalAnalysis({ analysis }: MathematicalAnalysisProps) {
  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'high': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getRiskIcon = (level: string) => {
    switch (level) {
      case 'low': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'medium': return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'high': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default: return <BarChart3 className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStateColor = (state: string) => {
    switch (state) {
      case 'visible': return 'bg-green-100 text-green-800';
      case 'latent': return 'bg-yellow-100 text-yellow-800';
      case 'forgotten': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Advanced Mathematical Analysis
        </h3>
        <p className="text-sm text-gray-600">
          Predictive modeling using dynamical systems, Markov chains, and control theory
        </p>
      </div>

      {/* Relevance Decay Analysis */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <TrendingDown className="h-5 w-5 text-blue-600" />
            Relevance Decay Model
          </CardTitle>
          <CardDescription>
            Mathematical prediction of content relevance over time using exponential decay: R(t) = R₀ · e^(-λt)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-700">Current Relevance</p>
              <div className="flex items-center gap-2">
                <div className="text-2xl font-bold text-blue-600">
                  {(analysis.relevanceDecay.currentRelevance * 100).toFixed(1)}%
                </div>
              </div>
              <Progress 
                value={analysis.relevanceDecay.currentRelevance * 100} 
                className="h-2"
              />
            </div>
            
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-700">Decay Rate (λ)</p>
              <div className="text-2xl font-bold text-orange-600">
                {analysis.relevanceDecay.decayRate.toFixed(3)}
              </div>
              <p className="text-xs text-gray-500">per day</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-700">Days to Threshold</p>
              <div className="text-2xl font-bold text-red-600">
                {analysis.relevanceDecay.daysToThreshold}
              </div>
              <p className="text-xs text-gray-500">until 50% relevance</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-700">Refresh Frequency</p>
              <div className="text-2xl font-bold text-green-600">
                {analysis.relevanceDecay.recommendedRefreshFrequency}
              </div>
              <p className="text-xs text-gray-500">days between updates</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Visibility Risk Analysis */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-purple-600" />
            Markov Chain Visibility States
          </CardTitle>
          <CardDescription>
            Probability-based modeling of visibility state transitions (visible → latent → forgotten)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-gray-700">Current State:</span>
              <Badge className={getStateColor(analysis.visibilityRisk.currentState)}>
                {analysis.visibilityRisk.currentState.toUpperCase()}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              {getRiskIcon(analysis.visibilityRisk.riskLevel)}
              <span className={`text-sm font-medium ${getRiskColor(analysis.visibilityRisk.riskLevel)}`}>
                {analysis.visibilityRisk.riskLevel.toUpperCase()} RISK
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-700">Transition Probability</p>
              <div className="text-2xl font-bold text-purple-600">
                {(analysis.visibilityRisk.transitionProbability * 100).toFixed(1)}%
              </div>
              <Progress 
                value={analysis.visibilityRisk.transitionProbability * 100} 
                className="h-2"
              />
            </div>
            
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-700">Time to Decay</p>
              <div className="text-2xl font-bold text-orange-600">
                {analysis.visibilityRisk.timeToDecay}
              </div>
              <p className="text-xs text-gray-500">days (expected)</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-700">Risk Assessment</p>
              <div className={`text-lg font-bold ${getRiskColor(analysis.visibilityRisk.riskLevel)}`}>
                {analysis.visibilityRisk.riskLevel === 'low' ? 'STABLE' :
                 analysis.visibilityRisk.riskLevel === 'medium' ? 'MONITOR' : 'ACTION NEEDED'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Retrieval Probability */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-indigo-600" />
            LLM Retrieval Probability
          </CardTitle>
          <CardDescription>
            Likelihood of content being retrieved by AI systems using P(d|q) = softmax(S(q,d))
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-700">Average Score</p>
              <div className="text-2xl font-bold text-indigo-600">
                {(analysis.retrievalProbability.averageScore * 100).toFixed(1)}%
              </div>
              <Progress 
                value={analysis.retrievalProbability.averageScore * 100} 
                className="h-2"
              />
            </div>
            
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-700">Confidence Range</p>
              <div className="text-lg font-bold text-blue-600">
                {(analysis.retrievalProbability.confidenceRange[0] * 100).toFixed(1)}% - {(analysis.retrievalProbability.confidenceRange[1] * 100).toFixed(1)}%
              </div>
              <p className="text-xs text-gray-500">95% confidence interval</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-700">Optimization Potential</p>
              <div className="text-2xl font-bold text-green-600">
                {(analysis.retrievalProbability.optimizationPotential * 100).toFixed(1)}%
              </div>
              <p className="text-xs text-gray-500">improvement possible</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Control System Recommendations */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-emerald-600" />
            Optimal Control Strategy
          </CardTitle>
          <CardDescription>
            Model Predictive Control (MPC) recommendations for maintaining AI visibility
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-700">
                <Clock className="h-4 w-4 inline mr-1" />
                Update Frequency
              </p>
              <div className="text-2xl font-bold text-emerald-600">
                {analysis.controlRecommendations.contentUpdateFrequency}
              </div>
              <p className="text-xs text-gray-500">updates/week</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-700">
                <TrendingUp className="h-4 w-4 inline mr-1" />
                PR Intensity
              </p>
              <div className="text-2xl font-bold text-blue-600">
                {analysis.controlRecommendations.prCampaignIntensity}
              </div>
              <p className="text-xs text-gray-500">effort level (1-3)</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-700">Expected Gain</p>
              <div className="text-2xl font-bold text-purple-600">
                +{(analysis.controlRecommendations.expectedImprovement * 100).toFixed(1)}%
              </div>
              <p className="text-xs text-gray-500">visibility improvement</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-700">Time to Target</p>
              <div className="text-2xl font-bold text-orange-600">
                {analysis.controlRecommendations.timeToTarget}
              </div>
              <p className="text-xs text-gray-500">days</p>
            </div>
          </div>
          
          {/* Action Alert */}
          {analysis.visibilityRisk.riskLevel === 'high' && (
            <Alert className="border-red-200 bg-red-50">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                <strong>Immediate action required:</strong> Your content is at high risk of becoming invisible to AI systems. 
                Increase update frequency to {analysis.controlRecommendations.contentUpdateFrequency} times per week and 
                launch PR campaigns with intensity level {analysis.controlRecommendations.prCampaignIntensity}.
              </AlertDescription>
            </Alert>
          )}
          
          {analysis.visibilityRisk.riskLevel === 'medium' && (
            <Alert className="border-yellow-200 bg-yellow-50">
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
              <AlertDescription className="text-yellow-800">
                <strong>Monitoring recommended:</strong> Your content shows signs of declining visibility. 
                Consider following the recommended update frequency and maintain consistent PR efforts.
              </AlertDescription>
            </Alert>
          )}
          
          {analysis.visibilityRisk.riskLevel === 'low' && (
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                <strong>Good visibility status:</strong> Your content is performing well in AI systems. 
                Maintain current strategy with occasional updates as recommended.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}