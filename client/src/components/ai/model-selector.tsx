import React, { useState, useEffect } from 'react';
import { Check, ChevronDown, Info } from 'lucide-react';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { useLocalStorage } from '@/hooks/use-local-storage';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Types for different AI models
export type ModelProvider = 
  | 'openai' 
  | 'anthropic' 
  | 'google' 
  | 'perplexity'
  | 'mistral'
  | 'cohere'
  | 'llama';

export interface AIModel {
  id: string;
  name: string;
  provider: ModelProvider;
  description: string;
  capabilities: string[];
  contextWindow: number;
  supportsMultimodal: boolean;
  tier: 'free' | 'solo' | 'startup' | 'business';
  isNew?: boolean;
}

// Available AI models (could be fetched from API in production)
export const AI_MODELS: AIModel[] = [
  {
    id: 'gpt-3.5-turbo',
    name: 'GPT-3.5 Turbo',
    provider: 'openai',
    description: 'Good balance of performance and cost',
    capabilities: ['text generation', 'content analysis', 'summarization'],
    contextWindow: 16000,
    supportsMultimodal: false,
    tier: 'free'
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'openai',
    description: 'Latest multimodal GPT model with advanced capabilities',
    capabilities: ['text generation', 'content analysis', 'image understanding', 'complex reasoning'],
    contextWindow: 128000,
    supportsMultimodal: true,
    tier: 'startup',
    isNew: true
  },
  {
    id: 'claude-3-7-sonnet-20250219',
    name: 'Claude 3.7 Sonnet',
    provider: 'anthropic',
    description: 'High-quality alternative to GPT with strong capabilities',
    capabilities: ['text generation', 'content analysis', 'detailed reasoning', 'image understanding'],
    contextWindow: 200000,
    supportsMultimodal: true,
    tier: 'business',
    isNew: true
  },
  {
    id: 'llama-3-1-sonar-small-128k-online', 
    name: 'Llama 3.1 Sonar',
    provider: 'perplexity',
    description: 'Best for real-time information with search integration',
    capabilities: ['text generation', 'internet search', 'real-time data access'],
    contextWindow: 128000,
    supportsMultimodal: false,
    tier: 'startup'
  },
  {
    id: 'gemini-1.5-pro',
    name: 'Gemini 1.5 Pro',
    provider: 'google',
    description: 'Google\'s advanced multimodal AI model',
    capabilities: ['text generation', 'content analysis', 'image understanding', 'code generation'],
    contextWindow: 1000000,
    supportsMultimodal: true,
    tier: 'business'
  },
  {
    id: 'mistral-large',
    name: 'Mistral Large',
    provider: 'mistral',
    description: 'Efficient AI model with strong reasoning capabilities',
    capabilities: ['text generation', 'content analysis', 'reasoning'],
    contextWindow: 32000,
    supportsMultimodal: false,
    tier: 'startup'
  },
  {
    id: 'command-r',
    name: 'Command-R',
    provider: 'cohere',
    description: 'Specialized for enterprise content and retrieval',
    capabilities: ['text generation', 'document analysis', 'knowledge retrieval'],
    contextWindow: 128000,
    supportsMultimodal: false,
    tier: 'business'
  }
];

// Group models by provider
const getModelsByProvider = () => {
  const grouped: Record<ModelProvider, AIModel[]> = {
    openai: [],
    anthropic: [],
    google: [],
    perplexity: [],
    mistral: [],
    cohere: [],
    llama: []
  };
  
  AI_MODELS.forEach(model => {
    grouped[model.provider].push(model);
  });
  
  return grouped;
};

interface ModelSelectorProps {
  onModelChange?: (model: AIModel) => void;
  userTier?: 'free' | 'solo' | 'startup' | 'business';
  showProviderFilter?: boolean;
  purpose?: string;
  defaultModelId?: string;
  className?: string;
}

export default function ModelSelector({
  onModelChange,
  userTier = 'free',
  showProviderFilter = false,
  purpose = 'general',
  defaultModelId = 'gpt-3.5-turbo',
  className = ''
}: ModelSelectorProps) {
  // Use local storage to remember user's model preference for each purpose
  const [selectedModelId, setSelectedModelId] = useLocalStorage<string>(
    `geopt-selected-model-${purpose}`,
    defaultModelId
  );
  
  const [activeProviders, setActiveProviders] = useState<ModelProvider[]>(['openai', 'anthropic', 'perplexity', 'google', 'mistral', 'cohere', 'llama']);
  const { toast } = useToast();
  
  // Find the selected model
  const selectedModel = AI_MODELS.find(model => model.id === selectedModelId) || AI_MODELS[0];
  
  // Effect to notify parent component of selected model
  useEffect(() => {
    if (onModelChange && selectedModel) {
      onModelChange(selectedModel);
    }
  }, [selectedModel, onModelChange]);
  
  // Filter models based on user tier and active providers
  const getAvailableModels = () => {
    const tierLevels = {
      'free': 0,
      'solo': 1,
      'startup': 2,
      'business': 3
    };
    
    return AI_MODELS.filter(model => {
      const isProviderActive = activeProviders.includes(model.provider);
      const isAllowedForTier = tierLevels[model.tier] <= tierLevels[userTier];
      return isProviderActive && isAllowedForTier;
    });
  };
  
  const availableModels = getAvailableModels();
  const modelsByProvider = getModelsByProvider();
  
  const toggleProvider = (provider: ModelProvider) => {
    if (activeProviders.includes(provider)) {
      if (activeProviders.length > 1) {
        setActiveProviders(activeProviders.filter(p => p !== provider));
      } else {
        toast({
          title: "Cannot remove all providers",
          description: "At least one AI provider must be active",
          variant: "destructive"
        });
      }
    } else {
      setActiveProviders([...activeProviders, provider]);
    }
  };
  
  const handleModelChange = (modelId: string) => {
    const newModel = AI_MODELS.find(model => model.id === modelId);
    
    if (newModel) {
      // Check if model is available based on user's tier
      const tierLevels = {
        'free': 0,
        'solo': 1,
        'startup': 2,
        'business': 3
      };
      
      if (tierLevels[newModel.tier] > tierLevels[userTier]) {
        toast({
          title: `${newModel.name} requires ${newModel.tier} tier`,
          description: `Upgrade your plan to access this model`,
          variant: "destructive"
        });
        return;
      }
      
      setSelectedModelId(modelId);
    }
  };
  
  // Get provider display information
  const providerDisplayInfo: Record<ModelProvider, { name: string, color: string }> = {
    openai: { name: 'OpenAI', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' },
    anthropic: { name: 'Anthropic', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300' },
    google: { name: 'Google', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' },
    perplexity: { name: 'Perplexity', color: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300' },
    mistral: { name: 'Mistral AI', color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300' },
    cohere: { name: 'Cohere', color: 'bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-300' },
    llama: { name: 'Llama', color: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300' }
  };
  
  return (
    <div className={`space-y-2 ${className}`}>
      {showProviderFilter && (
        <div className="flex flex-wrap gap-2 mb-3">
          {Object.keys(modelsByProvider).map((provider) => {
            const typedProvider = provider as ModelProvider;
            if (modelsByProvider[typedProvider].length > 0) {
              const { name, color } = providerDisplayInfo[typedProvider];
              return (
                <Badge
                  key={provider}
                  variant={activeProviders.includes(typedProvider) ? "default" : "outline"}
                  className={`cursor-pointer ${activeProviders.includes(typedProvider) ? color : ''}`}
                  onClick={() => toggleProvider(typedProvider)}
                >
                  {activeProviders.includes(typedProvider) && <Check className="mr-1 h-3 w-3" />}
                  {name}
                </Badge>
              );
            }
            return null;
          })}
        </div>
      )}
      
      <Select value={selectedModelId} onValueChange={handleModelChange}>
        <SelectTrigger className={`w-full ${className}`}>
          <SelectValue>
            <div className="flex items-center">
              <span>{selectedModel.name}</span>
              {selectedModel.isNew && (
                <Badge variant="outline" className="ml-2 bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300">
                  NEW
                </Badge>
              )}
            </div>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {availableModels.length > 0 ? (
            availableModels.map(model => (
              <SelectItem key={model.id} value={model.id}>
                <div className="flex items-center justify-between w-full">
                  <div className="flex flex-col">
                    <div className="flex items-center">
                      <span>{model.name}</span>
                      {model.isNew && (
                        <Badge variant="outline" className="ml-2 bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300">
                          NEW
                        </Badge>
                      )}
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">{model.description}</span>
                  </div>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="h-4 w-4 text-gray-400" />
                      </TooltipTrigger>
                      <TooltipContent className="w-80 p-2">
                        <div className="space-y-2">
                          <p><strong>Provider:</strong> {providerDisplayInfo[model.provider].name}</p>
                          <p><strong>Context Window:</strong> {model.contextWindow.toLocaleString()} tokens</p>
                          <p><strong>Multimodal:</strong> {model.supportsMultimodal ? 'Yes' : 'No'}</p>
                          <p><strong>Required Tier:</strong> {model.tier.charAt(0).toUpperCase() + model.tier.slice(1)}</p>
                          <div>
                            <strong>Capabilities:</strong>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {model.capabilities.map((capability, i) => (
                                <Badge key={i} variant="secondary" className="text-xs">
                                  {capability}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </SelectItem>
            ))
          ) : (
            <div className="p-2 text-center text-gray-500">
              No models available with current filters
            </div>
          )}
        </SelectContent>
      </Select>
    </div>
  );
}