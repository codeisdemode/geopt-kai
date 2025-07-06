import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Store, 
  MapPin, 
  Clock, 
  Zap, 
  MessageCircle, 
  ChevronRight, 
  ChevronLeft,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface PromptWizardProps {
  onComplete: (config: PromptMonitorConfig) => void;
  onCancel: () => void;
}

interface PromptMonitorConfig {
  businessInfo: {
    name: string;
    location: string;
    industry: string;
    description: string;
  };
  monitoringQuery: {
    prompt: string;
    expectedMention: string;
    platforms: string[];
  };
  schedule: {
    frequency: string;
    notifications: boolean;
    alertThreshold: number;
  };
}

export function PromptWizard({ onComplete, onCancel }: PromptWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [config, setConfig] = useState<PromptMonitorConfig>({
    businessInfo: {
      name: '',
      location: '',
      industry: '',
      description: ''
    },
    monitoringQuery: {
      prompt: '',
      expectedMention: '',
      platforms: []
    },
    schedule: {
      frequency: 'daily',
      notifications: true,
      alertThreshold: 50
    }
  });

  const industries = [
    'Restaurant/Food Service',
    'Retail/Shopping',
    'Professional Services',
    'Healthcare',
    'Technology',
    'Real Estate',
    'Education',
    'Other'
  ];

  const platforms = [
    { id: 'chatgpt', name: 'ChatGPT', description: 'OpenAI\'s conversational AI' },
    { id: 'perplexity', name: 'Perplexity', description: 'AI-powered search engine' },
    { id: 'google-sge', name: 'Google SGE', description: 'Google\'s Search Generative Experience' },
    { id: 'bing-chat', name: 'Bing Chat', description: 'Microsoft\'s AI search assistant' }
  ];

  const generatePromptSuggestions = () => {
    const { name, location, industry } = config.businessInfo;
    
    if (!name || !location || !industry) return [];

    const suggestions = [
      `What are the best ${industry.toLowerCase()} in ${location}?`,
      `Top rated ${industry.toLowerCase()} near ${location}`,
      `Recommended ${industry.toLowerCase()} in ${location} area`,
      `Where to find quality ${industry.toLowerCase()} in ${location}?`,
      `Best ${industry.toLowerCase()} services in ${location}`
    ];

    return suggestions;
  };

  const handleStepForward = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete(config);
    }
  };

  const handleStepBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return config.businessInfo.name && config.businessInfo.location && config.businessInfo.industry;
      case 2:
        return config.monitoringQuery.prompt && config.monitoringQuery.platforms.length > 0;
      case 3:
        return true;
      default:
        return false;
    }
  };

  const updateBusinessInfo = (field: keyof typeof config.businessInfo, value: string) => {
    setConfig(prev => ({
      ...prev,
      businessInfo: { ...prev.businessInfo, [field]: value }
    }));
  };

  const updateMonitoringQuery = (field: keyof typeof config.monitoringQuery, value: any) => {
    setConfig(prev => ({
      ...prev,
      monitoringQuery: { ...prev.monitoringQuery, [field]: value }
    }));
  };

  const updateSchedule = (field: keyof typeof config.schedule, value: any) => {
    setConfig(prev => ({
      ...prev,
      schedule: { ...prev.schedule, [field]: value }
    }));
  };

  const togglePlatform = (platformId: string) => {
    const platforms = config.monitoringQuery.platforms;
    const newPlatforms = platforms.includes(platformId)
      ? platforms.filter(p => p !== platformId)
      : [...platforms, platformId];
    
    updateMonitoringQuery('platforms', newPlatforms);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                Set Up AI Monitoring
              </CardTitle>
              <CardDescription>
                Monitor your business mentions across AI platforms in 3 simple steps
              </CardDescription>
            </div>
            <Badge variant="outline">Step {currentStep} of 3</Badge>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Progress Indicator */}
          <div className="flex items-center space-x-2">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step < currentStep ? 'bg-green-500 text-white' :
                  step === currentStep ? 'bg-blue-500 text-white' :
                  'bg-gray-200 text-gray-600'
                }`}>
                  {step < currentStep ? <CheckCircle className="h-4 w-4" /> : step}
                </div>
                {step < 3 && <div className={`w-12 h-0.5 ${step < currentStep ? 'bg-green-500' : 'bg-gray-200'}`} />}
              </div>
            ))}
          </div>

          {/* Step 1: Business Information */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-lg font-semibold">
                <Store className="h-5 w-5" />
                Tell us about your business
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="business-name">Business Name *</Label>
                  <Input
                    id="business-name"
                    placeholder="e.g., Bloemenwinkel Amsterdam"
                    value={config.businessInfo.name}
                    onChange={(e) => updateBusinessInfo('name', e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="location">Location *</Label>
                  <Input
                    id="location"
                    placeholder="e.g., Eindhoven, Netherlands"
                    value={config.businessInfo.location}
                    onChange={(e) => updateBusinessInfo('location', e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="industry">Industry *</Label>
                <Select onValueChange={(value) => updateBusinessInfo('industry', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your industry" />
                  </SelectTrigger>
                  <SelectContent>
                    {industries.map((industry) => (
                      <SelectItem key={industry} value={industry}>
                        {industry}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Business Description (Optional)</Label>
                <Textarea
                  id="description"
                  placeholder="Brief description of your business services..."
                  value={config.businessInfo.description}
                  onChange={(e) => updateBusinessInfo('description', e.target.value)}
                  rows={3}
                />
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5" />
                  <div className="text-sm text-blue-800">
                    <strong>Example:</strong> A flower shop in Eindhoven would monitor queries like 
                    "What are the best flower shops in Eindhoven?" to see if their business appears in AI responses.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Monitoring Query */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-lg font-semibold">
                <MessageCircle className="h-5 w-5" />
                What should AI platforms be asked?
              </div>

              <div className="space-y-2">
                <Label htmlFor="monitoring-query">Monitoring Query *</Label>
                <Textarea
                  id="monitoring-query"
                  placeholder="Enter the question you want to monitor..."
                  value={config.monitoringQuery.prompt}
                  onChange={(e) => updateMonitoringQuery('prompt', e.target.value)}
                  rows={3}
                />
              </div>

              {/* Smart Suggestions */}
              {config.businessInfo.name && (
                <div className="space-y-2">
                  <Label>Smart Suggestions</Label>
                  <div className="grid grid-cols-1 gap-2">
                    {generatePromptSuggestions().map((suggestion, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        className="text-left justify-start h-auto p-3 text-sm"
                        onClick={() => updateMonitoringQuery('prompt', suggestion)}
                      >
                        {suggestion}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="expected-mention">Expected Business Mention</Label>
                <Input
                  id="expected-mention"
                  placeholder="How should your business be mentioned?"
                  value={config.monitoringQuery.expectedMention}
                  onChange={(e) => updateMonitoringQuery('expectedMention', e.target.value)}
                />
                <p className="text-xs text-gray-600">
                  Optional: Specify how you expect your business to be referenced in responses
                </p>
              </div>

              <div className="space-y-3">
                <Label>AI Platforms to Monitor *</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {platforms.map((platform) => (
                    <Card 
                      key={platform.id}
                      className={`cursor-pointer transition-colors ${
                        config.monitoringQuery.platforms.includes(platform.id) 
                          ? 'bg-blue-50 border-blue-200' 
                          : 'hover:bg-gray-50'
                      }`}
                      onClick={() => togglePlatform(platform.id)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <div className="font-medium">{platform.name}</div>
                            <div className="text-sm text-gray-600">{platform.description}</div>
                          </div>
                          <Checkbox 
                            checked={config.monitoringQuery.platforms.includes(platform.id)}
                            onChange={() => togglePlatform(platform.id)}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Schedule and Notifications */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-lg font-semibold">
                <Clock className="h-5 w-5" />
                Configure monitoring schedule
              </div>

              <div className="space-y-3">
                <Label>Monitoring Frequency</Label>
                <RadioGroup 
                  value={config.schedule.frequency}
                  onValueChange={(value) => updateSchedule('frequency', value)}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="daily" id="daily" />
                    <Label htmlFor="daily">Daily - Check every 24 hours</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="weekly" id="weekly" />
                    <Label htmlFor="weekly">Weekly - Check every 7 days</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="monthly" id="monthly" />
                    <Label htmlFor="monthly">Monthly - Check every 30 days</Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-3">
                <Label>Alert Threshold</Label>
                <div className="space-y-2">
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={config.schedule.alertThreshold}
                    onChange={(e) => updateSchedule('alertThreshold', parseInt(e.target.value))}
                  />
                  <p className="text-sm text-gray-600">
                    Get notified when your visibility score drops below this percentage
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="notifications"
                  checked={config.schedule.notifications}
                  onCheckedChange={(checked) => updateSchedule('notifications', checked)}
                />
                <Label htmlFor="notifications">
                  Send email notifications for score changes
                </Label>
              </div>

              {/* Summary */}
              <div className="bg-green-50 p-4 rounded-lg space-y-2">
                <div className="font-medium text-green-800">Monitoring Summary:</div>
                <div className="text-sm text-green-700 space-y-1">
                  <div>• Business: {config.businessInfo.name} in {config.businessInfo.location}</div>
                  <div>• Query: "{config.monitoringQuery.prompt}"</div>
                  <div>• Platforms: {config.monitoringQuery.platforms.length} selected</div>
                  <div>• Frequency: {config.schedule.frequency}</div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between pt-4">
            <Button
              variant="outline"
              onClick={currentStep === 1 ? onCancel : handleStepBack}
              disabled={currentStep === 1}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              {currentStep === 1 ? 'Cancel' : 'Back'}
            </Button>
            
            <Button
              onClick={handleStepForward}
              disabled={!isStepValid()}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {currentStep === 3 ? (
                <>
                  <Zap className="h-4 w-4 mr-1" />
                  Start Monitoring
                </>
              ) : (
                <>
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}