import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PersistentSection } from "@/components/ui/persistent-layout";
import { 
  BookOpen, 
  Video, 
  FileText, 
  CheckCircle, 
  Star, 
  Clock, 
  Bookmark,
  Search,
  BookMarked,
  GraduationCap,
  Code,
  FileQuestion
} from 'lucide-react';
import { PersistentSearch } from "@/components/ui/persistent-search";
import { useLocalStorage } from '@/hooks/use-local-storage';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Types for educational resources
interface Resource {
  id: string;
  title: string;
  description: string;
  type: 'article' | 'video' | 'guide' | 'case-study' | 'webinar' | 'template' | 'tool' | 'faq';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  topics: string[];
  url: string;
  duration?: number; // in minutes
  author?: string;
  publishedAt: string;
  featured?: boolean;
}

// Types for user progress tracking
interface UserProgress {
  resourcesStarted: string[];
  resourcesCompleted: string[];
  bookmarked: string[];
  lastViewed: string | null;
}

// Sample educational resources
const RESOURCES: Resource[] = [
  {
    id: 'r1',
    title: 'Getting Started with AI Search Optimization',
    description: 'Learn the basics of optimizing your content for AI search engines and large language models.',
    type: 'guide',
    difficulty: 'beginner',
    topics: ['basics', 'optimization', 'getting-started'],
    url: '/resources/getting-started',
    duration: 15,
    author: 'Geopt Team',
    publishedAt: '2025-01-15',
    featured: true
  },
  {
    id: 'r2',
    title: 'Understanding E-E-A-T for AI Content',
    description: 'Deep dive into Experience, Expertise, Authoritativeness, and Trustworthiness and why they matter for AI engines.',
    type: 'article',
    difficulty: 'intermediate',
    topics: ['eeat', 'trust', 'authority'],
    url: '/resources/eeat-guide',
    duration: 20,
    author: 'Dr. Emma Wilson',
    publishedAt: '2025-02-03'
  },
  {
    id: 'r3',
    title: 'Schema Markup for AI Comprehension',
    description: 'How to implement structured data to help AI models better understand your content.',
    type: 'video',
    difficulty: 'intermediate',
    topics: ['schema', 'structured-data', 'technical'],
    url: '/resources/schema-markup',
    duration: 35,
    author: 'Michael Chen',
    publishedAt: '2025-02-22'
  },
  {
    id: 'r4',
    title: 'The Future of Search: AI vs Traditional SEO',
    description: 'Compare traditional search engine optimization with AI-focused optimization strategies.',
    type: 'webinar',
    difficulty: 'beginner',
    topics: ['seo', 'future', 'strategy'],
    url: '/resources/future-of-search',
    duration: 60,
    author: 'Sarah Johnson',
    publishedAt: '2025-03-10',
    featured: true
  },
  {
    id: 'r5',
    title: 'Prompt Engineering for Better AI Responses',
    description: 'Advanced techniques for crafting prompts that get you better results from AI models.',
    type: 'guide',
    difficulty: 'advanced',
    topics: ['prompts', 'engineering', 'optimization'],
    url: '/resources/prompt-engineering',
    duration: 45,
    author: 'Alex Rivera',
    publishedAt: '2025-03-15'
  },
  {
    id: 'r6',
    title: 'How Company X Increased AI Visibility by 300%',
    description: 'Case study of a successful AI optimization campaign using Geopt platform.',
    type: 'case-study',
    difficulty: 'intermediate',
    topics: ['case-study', 'success', 'implementation'],
    url: '/resources/case-study-company-x',
    duration: 25,
    author: 'Geopt Research Team',
    publishedAt: '2025-04-05'
  },
  {
    id: 'r7',
    title: 'AI Content Audit Template',
    description: 'A customizable template to audit your content for AI readability and optimization.',
    type: 'template',
    difficulty: 'beginner',
    topics: ['audit', 'template', 'assessment'],
    url: '/resources/audit-template',
    author: 'Geopt Team',
    publishedAt: '2025-04-12'
  },
  {
    id: 'r8',
    title: 'Technical Implementation of JSON-LD for AI',
    description: 'Step-by-step guide to implementing JSON-LD structured data for better AI comprehension.',
    type: 'guide',
    difficulty: 'advanced',
    topics: ['technical', 'implementation', 'json-ld', 'schema'],
    url: '/resources/json-ld-guide',
    duration: 40,
    author: 'Tyler Zhang',
    publishedAt: '2025-04-20'
  },
  {
    id: 'r9',
    title: 'Simulating AI Comprehension with Geopt Tools',
    description: 'Learn how to use Geopt\'s simulation tools to predict how AI will interpret your content.',
    type: 'video',
    difficulty: 'intermediate',
    topics: ['simulation', 'tools', 'testing'],
    url: '/resources/simulation-tutorial',
    duration: 30,
    author: 'Geopt Team',
    publishedAt: '2025-05-01',
    featured: true
  },
  {
    id: 'r10',
    title: 'Frequently Asked Questions About AI Optimization',
    description: 'Answers to common questions about optimizing content for AI search engines.',
    type: 'faq',
    difficulty: 'beginner',
    topics: ['faq', 'questions', 'basics'],
    url: '/resources/faq',
    author: 'Geopt Support Team',
    publishedAt: '2025-05-10'
  }
];

// Default empty user progress
const DEFAULT_USER_PROGRESS: UserProgress = {
  resourcesStarted: [],
  resourcesCompleted: [],
  bookmarked: [],
  lastViewed: null
};

interface LearningResourcesProps {
  className?: string;
}

export default function LearningResources({ className = '' }: LearningResourcesProps) {
  // Persistent user progress
  const [userProgress, setUserProgress] = useLocalStorage<UserProgress>(
    'geopt-learning-progress',
    DEFAULT_USER_PROGRESS
  );
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'all' | 'bookmarked' | 'started' | 'completed'>('all');
  
  // Extract all unique topics for filter options
  const allTopics = Array.from(new Set(RESOURCES.flatMap(resource => resource.topics)));
  
  // Filter resources based on current filters
  const getFilteredResources = () => {
    return RESOURCES.filter(resource => {
      // Search query filter
      const matchesSearch = 
        searchQuery === '' || 
        resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        resource.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      // Topic filter
      const matchesTopics = 
        selectedTopics.length === 0 || 
        selectedTopics.some(topic => resource.topics.includes(topic));
      
      // Difficulty filter
      const matchesDifficulty = 
        selectedDifficulty === 'all' || 
        resource.difficulty === selectedDifficulty;
      
      // Type filter
      const matchesType = 
        selectedType === 'all' || 
        resource.type === selectedType;
      
      // View mode filter
      let matchesViewMode = true;
      if (viewMode === 'bookmarked') {
        matchesViewMode = userProgress.bookmarked.includes(resource.id);
      } else if (viewMode === 'started') {
        matchesViewMode = userProgress.resourcesStarted.includes(resource.id) && 
                         !userProgress.resourcesCompleted.includes(resource.id);
      } else if (viewMode === 'completed') {
        matchesViewMode = userProgress.resourcesCompleted.includes(resource.id);
      }
      
      return matchesSearch && matchesTopics && matchesDifficulty && matchesType && matchesViewMode;
    });
  };
  
  const filteredResources = getFilteredResources();
  
  // Calculate completion percentage
  const completionPercentage = RESOURCES.length > 0 
    ? Math.round((userProgress.resourcesCompleted.length / RESOURCES.length) * 100)
    : 0;
  
  // Handle resource interactions
  const toggleBookmark = (resourceId: string) => {
    setUserProgress(prev => {
      if (prev.bookmarked.includes(resourceId)) {
        return {
          ...prev,
          bookmarked: prev.bookmarked.filter(id => id !== resourceId)
        };
      } else {
        return {
          ...prev,
          bookmarked: [...prev.bookmarked, resourceId]
        };
      }
    });
  };
  
  const markAsStarted = (resourceId: string) => {
    setUserProgress(prev => {
      if (!prev.resourcesStarted.includes(resourceId)) {
        return {
          ...prev,
          resourcesStarted: [...prev.resourcesStarted, resourceId],
          lastViewed: resourceId
        };
      }
      return {
        ...prev,
        lastViewed: resourceId
      };
    });
  };
  
  const markAsCompleted = (resourceId: string) => {
    setUserProgress(prev => {
      if (!prev.resourcesStarted.includes(resourceId)) {
        return {
          ...prev,
          resourcesStarted: [...prev.resourcesStarted, resourceId],
          resourcesCompleted: [...prev.resourcesCompleted, resourceId]
        };
      } else if (!prev.resourcesCompleted.includes(resourceId)) {
        return {
          ...prev,
          resourcesCompleted: [...prev.resourcesCompleted, resourceId]
        };
      }
      return prev;
    });
  };
  
  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };
  
  const toggleTopicFilter = (topic: string) => {
    setSelectedTopics(prev => 
      prev.includes(topic) 
        ? prev.filter(t => t !== topic) 
        : [...prev, topic]
    );
  };
  
  // Resource type icon mapping
  const getResourceTypeIcon = (type: Resource['type']) => {
    switch (type) {
      case 'article':
        return <FileText className="h-5 w-5" />;
      case 'video':
        return <Video className="h-5 w-5" />;
      case 'guide':
        return <BookOpen className="h-5 w-5" />;
      case 'case-study':
        return <GraduationCap className="h-5 w-5" />;
      case 'webinar':
        return <Video className="h-5 w-5" />;
      case 'template':
        return <Code className="h-5 w-5" />;
      case 'tool':
        return <BookMarked className="h-5 w-5" />;
      case 'faq':
        return <FileQuestion className="h-5 w-5" />;
      default:
        return <FileText className="h-5 w-5" />;
    }
  };
  
  // Format difficulty label with appropriate color
  const getDifficultyBadge = (difficulty: Resource['difficulty']) => {
    switch (difficulty) {
      case 'beginner':
        return <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">Beginner</Badge>;
      case 'intermediate':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">Intermediate</Badge>;
      case 'advanced':
        return <Badge variant="outline" className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300">Advanced</Badge>;
      default:
        return null;
    }
  };
  
  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <h2 className="text-3xl font-bold">Learning Resources</h2>
          
          <div className="flex items-center gap-2">
            <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as any)}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="bookmarked">Bookmarked</TabsTrigger>
                <TabsTrigger value="started">In Progress</TabsTrigger>
                <TabsTrigger value="completed">Completed</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>
        
        {/* Learning progress card */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Your Learning Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                <div className="relative pt-1">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-blue-600 bg-blue-200">
                        {completionPercentage}% Complete
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-semibold inline-block text-blue-600">
                        {userProgress.resourcesCompleted.length}/{RESOURCES.length}
                      </span>
                    </div>
                  </div>
                  <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-blue-200">
                    <div 
                      style={{ width: `${completionPercentage}%` }} 
                      className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-500 transition-all duration-500"
                    ></div>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold">{RESOURCES.length}</div>
                  <div className="text-xs uppercase text-gray-500">Total Resources</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">{userProgress.resourcesStarted.length}</div>
                  <div className="text-xs uppercase text-gray-500">Started</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">{userProgress.resourcesCompleted.length}</div>
                  <div className="text-xs uppercase text-gray-500">Completed</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">{userProgress.bookmarked.length}</div>
                  <div className="text-xs uppercase text-gray-500">Bookmarked</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Filters and search */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-2">
            <PersistentSearch
              placeholder="Search resources..."
              onSearch={handleSearch}
              category="learning-resources"
              className="w-full"
            />
          </div>
          
          <div>
            <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Difficulties</SelectItem>
                <SelectItem value="beginner">Beginner</SelectItem>
                <SelectItem value="intermediate">Intermediate</SelectItem>
                <SelectItem value="advanced">Advanced</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="article">Articles</SelectItem>
                <SelectItem value="video">Videos</SelectItem>
                <SelectItem value="guide">Guides</SelectItem>
                <SelectItem value="case-study">Case Studies</SelectItem>
                <SelectItem value="webinar">Webinars</SelectItem>
                <SelectItem value="template">Templates</SelectItem>
                <SelectItem value="tool">Tools</SelectItem>
                <SelectItem value="faq">FAQs</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        {/* Topic filters */}
        <div className="flex flex-wrap gap-2">
          {allTopics.map(topic => (
            <Badge
              key={topic}
              variant={selectedTopics.includes(topic) ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => toggleTopicFilter(topic)}
            >
              {topic}
            </Badge>
          ))}
        </div>
        
        {/* Resource list */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredResources.length > 0 ? (
            filteredResources.map((resource) => {
              const isBookmarked = userProgress.bookmarked.includes(resource.id);
              const isStarted = userProgress.resourcesStarted.includes(resource.id);
              const isCompleted = userProgress.resourcesCompleted.includes(resource.id);
              
              return (
                <Card key={resource.id} className={`overflow-hidden ${resource.featured ? 'border-blue-300 dark:border-blue-700' : ''}`}>
                  {resource.featured && (
                    <div className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs font-medium px-2.5 py-0.5 text-center">
                      Featured Resource
                    </div>
                  )}
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        {getResourceTypeIcon(resource.type)}
                        <Badge>{resource.type}</Badge>
                        {getDifficultyBadge(resource.difficulty)}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className={`h-8 w-8 ${isBookmarked ? 'text-yellow-500' : ''}`}
                        onClick={() => toggleBookmark(resource.id)}
                      >
                        <Bookmark className="h-5 w-5" />
                      </Button>
                    </div>
                    <CardTitle className="text-lg mt-2">{resource.title}</CardTitle>
                    <CardDescription>{resource.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="pb-2">
                    <div className="flex flex-wrap gap-1 mb-3">
                      {resource.topics.map((topic) => (
                        <Badge key={topic} variant="secondary" className="text-xs">
                          {topic}
                        </Badge>
                      ))}
                    </div>
                    
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {resource.duration && (
                        <div className="flex items-center gap-1 mb-1">
                          <Clock className="h-4 w-4" />
                          <span>{resource.duration} min</span>
                        </div>
                      )}
                      {resource.author && (
                        <div>By {resource.author}</div>
                      )}
                    </div>
                  </CardContent>
                  <CardFooter className="pt-1 flex justify-between">
                    <Button 
                      variant="link" 
                      size="sm"
                      onClick={() => markAsStarted(resource.id)}
                    >
                      {isCompleted ? 'Review Again' : isStarted ? 'Continue' : 'Start Learning'}
                    </Button>
                    
                    {!isCompleted ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => markAsCompleted(resource.id)}
                        className="text-green-600"
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Mark Complete
                      </Button>
                    ) : (
                      <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Completed
                      </Badge>
                    )}
                  </CardFooter>
                </Card>
              );
            })
          ) : (
            <div className="col-span-full text-center py-10">
              <Search className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold mb-2">No resources found</h3>
              <p className="text-gray-500">Try adjusting your filters or search terms</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}