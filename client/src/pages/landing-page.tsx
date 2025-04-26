import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  CheckCircle, BarChart3, Search, Cpu, BrainCircuit, ArrowRight, 
  ArrowUpRight, ChevronRight, Sparkles, Zap, BarChart2, Bot, Webhook,
  Rocket, Star, Code, FileCheck, Glasses, Check, MessageSquare
} from "lucide-react";
import { GeoptLogo } from "@/components/ui/geopt-logo";

export default function LandingPage() {
  const [_, setLocation] = useLocation();
  const [animatedCount, setAnimatedCount] = useState(0);
  const [activeDemo, setActiveDemo] = useState("prompt");
  const [showPulse, setShowPulse] = useState(true);
  
  // Animation for stats counter
  useEffect(() => {
    const targetCount = 87;
    const duration = 2000; // ms
    const framesPerSecond = 60;
    const totalFrames = duration / 1000 * framesPerSecond;
    const increment = targetCount / totalFrames;
    let count = 0;
    let frame = 0;
    
    const timer = setInterval(() => {
      frame++;
      count += increment;
      if (frame <= totalFrames) {
        setAnimatedCount(Math.floor(count));
      } else {
        setAnimatedCount(targetCount);
        clearInterval(timer);
      }
    }, 1000 / framesPerSecond);

    return () => clearInterval(timer);
  }, []);

  // Pulse animation on hero elements
  useEffect(() => {
    const interval = setInterval(() => {
      setShowPulse(prev => !prev);
    }, 2500);
    
    return () => clearInterval(interval);
  }, []);

  // Floating particles component
  const Particles = () => (
    <div className="absolute inset-0 overflow-hidden">
      {Array.from({ length: 20 }).map((_, i) => (
        <div 
          key={i}
          className="absolute rounded-full bg-white/10"
          style={{
            width: `${Math.random() * 10 + 5}px`,
            height: `${Math.random() * 10 + 5}px`,
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            animation: `float ${Math.random() * 10 + 10}s linear infinite`,
            animationDelay: `${Math.random() * 5}s`,
            opacity: Math.random() * 0.5 + 0.2
          }}
        />
      ))}
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800 py-20 md:py-32 overflow-hidden">
        <style>{`
          @keyframes float {
            0% { transform: translate(0, 0) rotate(0deg); }
            50% { transform: translate(20px, -30px) rotate(180deg); }
            100% { transform: translate(0, 0) rotate(360deg); }
          }
          
          @keyframes pulse {
            0% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.05); opacity: 0.9; }
            100% { transform: scale(1); opacity: 1; }
          }
          
          .glow {
            box-shadow: 0 0 15px rgba(168, 85, 247, 0.5);
          }
          
          .radial-shine:before {
            content: "";
            position: absolute;
            top: -10%;
            left: -10%;
            width: 120%;
            height: 120%;
            background: radial-gradient(circle, rgba(168,85,247,0.3) 0%, rgba(139,92,246,0.1) 30%, rgba(0,0,0,0) 70%);
            z-index: -1;
          }
        `}</style>
        
        {/* Animated background elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        </div>
        <Particles />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col md:flex-row items-center">
            <div className="w-full md:w-1/2 md:pr-12 mb-12 md:mb-0">
              <div className="flex items-center mb-6">
                <GeoptLogo variant="light" className="w-64 mb-4" />
              </div>
              <div className="inline-block px-3 py-1 bg-purple-400/20 backdrop-blur-sm rounded-full text-purple-100 text-sm font-medium mb-6 border border-purple-400/30">
                <span className="flex items-center">
                  <Sparkles className="w-4 h-4 mr-1.5" />
                  Generative Engine Optimization Platform
                </span>
              </div>
              <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight mb-6">
                Optimize Your Content for <span className="relative">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-blue-300 inline-block">AI Search Engines</span>
                  <span className="absolute -bottom-1 left-0 w-full h-1 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full"></span>
                </span>
              </h1>
              <p className="text-lg text-purple-100 mb-8 max-w-lg">
                Geopt helps you optimize web content for AI search engines with real-time monitoring, 
                competitive analysis, and actionable recommendations powered by AI.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={() => setLocation("/auth")} 
                  size="lg" 
                  className={`bg-white text-purple-900 hover:bg-purple-50 relative overflow-hidden group ${showPulse ? 'animate-[pulse_2.5s_ease-in-out]' : ''}`}
                >
                  <span className="relative z-10 flex items-center">
                    Get Started Free
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                  <span className="absolute inset-0 bg-gradient-to-r from-purple-100 to-blue-100 opacity-0 group-hover:opacity-100 transition-opacity"></span>
                </Button>
                <Button 
                  onClick={() => setLocation("/subscription")}
                  variant="outline" 
                  size="lg" 
                  className="border-white text-white bg-purple-700/50 hover:bg-purple-700/80 transition-all duration-300"
                >
                  View Pricing
                </Button>
              </div>
              
              {/* Feature badges */}
              <div className="flex flex-wrap gap-2 mt-8">
                {[
                  { text: "AI Visibility" },
                  { text: "E-E-A-T Scoring" },
                  { text: "Prompt Analysis" },
                ].map((badge, i) => (
                  <Badge 
                    key={i} 
                    className="bg-white/10 text-white hover:bg-white/20 transition-colors border-0"
                  >
                    {badge.text}
                  </Badge>
                ))}
              </div>
            </div>
            
            <div className="w-full md:w-1/2">
              <div className={`relative bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 ${showPulse ? 'shadow-[0_0_25px_rgba(139,92,246,0.3)]' : 'shadow-[0_0_15px_rgba(139,92,246,0.1)]'} transition-shadow duration-1000 ease-in-out`}>
                {/* Abstract decorative element */}
                <div className="absolute -top-12 -right-12 w-24 h-24 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full blur-2xl opacity-30"></div>
                
                {/* Dashboard-like interface */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center">
                    <div className="h-3 w-3 rounded-full bg-purple-400 mr-2"></div>
                    <span className="text-white font-medium">Geopt Dashboard</span>
                  </div>
                  <div className="flex gap-1">
                    <div className="h-2 w-2 rounded-full bg-white/50"></div>
                    <div className="h-2 w-2 rounded-full bg-white/50"></div>
                    <div className="h-2 w-2 rounded-full bg-white/50"></div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {[
                    { icon: <BarChart3 className="h-6 w-6 text-purple-300" />, text: "AI Visibility Analytics" },
                    { icon: <Search className="h-6 w-6 text-purple-300" />, text: "E-E-A-T Analysis" },
                    { icon: <Cpu className="h-6 w-6 text-purple-300" />, text: "Prompt Monitoring" },
                    { icon: <BrainCircuit className="h-6 w-6 text-purple-300" />, text: "AI Simulators" }
                  ].map((item, index) => (
                    <div 
                      key={index} 
                      className="flex items-center p-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors cursor-pointer group"
                    >
                      <div className="p-2 rounded-md bg-purple-900/50 group-hover:bg-purple-800/70 transition-colors">
                        {item.icon}
                      </div>
                      <span className="ml-2 text-white font-medium text-sm">{item.text}</span>
                    </div>
                  ))}
                </div>
                
                {/* AI Visibility Score with animated counter */}
                <div className="bg-gradient-to-r from-purple-800 to-indigo-800 rounded-lg p-4 glow">
                  <div className="flex justify-between mb-2">
                    <span className="text-purple-200 text-sm">AI Visibility Score</span>
                    <span className="text-white font-medium">{animatedCount}/100</span>
                  </div>
                  <div className="w-full bg-purple-950/50 rounded-full h-2.5 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-purple-300 to-blue-300 h-2.5 rounded-full" 
                      style={{ width: `${animatedCount}%`, transition: 'width 2s ease-in-out' }}
                    ></div>
                  </div>
                  
                  {/* Mini metrics */}
                  <div className="grid grid-cols-3 gap-2 mt-4">
                    {[
                      { label: "Schema", value: "96%" },
                      { label: "Content", value: "82%" },
                      { label: "Trust", value: "90%" }
                    ].map((metric, i) => (
                      <div key={i} className="bg-white/5 rounded-md p-2 text-center">
                        <div className="text-white font-semibold text-sm">{metric.value}</div>
                        <div className="text-purple-200 text-xs">{metric.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Recent improvement notification */}
                <div className="flex items-center mt-4 p-3 rounded-md bg-green-500/10 border border-green-500/20 text-sm">
                  <div className="bg-green-500/20 p-1 rounded-full mr-2">
                    <CheckCircle className="h-4 w-4 text-green-400" />
                  </div>
                  <span className="text-green-300">Your visibility score improved by 12% this month</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section - New Animated Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-purple-100 text-purple-800 hover:bg-purple-200 border-0">How Geopt Works</Badge>
            <h2 className="text-3xl md:text-5xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-purple-800 via-purple-600 to-indigo-700">
              Supercharge Your AI Visibility
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Our platform analyzes, optimizes and monitors your web content to ensure maximum visibility in AI-powered search engines.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                step: "01",
                title: "Connect Your Website",
                description: "Add your website URL and let Geopt scan your content to identify optimization opportunities.",
                icon: <Webhook className="h-12 w-12 text-purple-600" />
              },
              {
                step: "02", 
                title: "AI Analysis & Recommendations",
                description: "Receive personalized recommendations based on detailed AI readability and E-E-A-T analysis.",
                icon: <BrainCircuit className="h-12 w-12 text-purple-600" />
              },
              {
                step: "03",
                title: "Monitor & Improve",
                description: "Track your progress over time and continually optimize your AI visibility score.",
                icon: <BarChart2 className="h-12 w-12 text-purple-600" />
              }
            ].map((step, index) => (
              <div key={index} className="relative p-6 rounded-2xl border border-purple-100 hover:border-purple-300 bg-white shadow-sm hover:shadow-md transition-all group">
                <div className="absolute -top-4 -left-4 h-8 w-8 rounded-full bg-purple-600 text-white flex items-center justify-center text-sm font-bold">
                  {step.step}
                </div>
                {index < 2 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2 z-10">
                    <ChevronRight className="h-6 w-6 text-purple-400" />
                  </div>
                )}
                <div className="mb-4 p-3 bg-purple-50 rounded-lg inline-block group-hover:bg-purple-100 transition-colors">
                  {step.icon}
                </div>
                <h3 className="text-xl font-bold mb-2 text-gray-900">{step.title}</h3>
                <p className="text-gray-600">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Feature Showcase */}
      <section className="py-20 bg-gradient-to-b from-white to-purple-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-purple-100 text-purple-800 hover:bg-purple-200 border-0">Powerful Features</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Everything You Need for AI SEO Success
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Comprehensive tools to analyze, optimize, and monitor your content's performance in AI search engines.
            </p>
          </div>

          <Tabs defaultValue="visibility" className="max-w-5xl mx-auto">
            <TabsList className="grid grid-cols-3 h-auto p-1 bg-purple-100/50 mb-8">
              <TabsTrigger value="visibility" className="py-3 data-[state=active]:bg-white">
                <BarChart3 className="mr-2 h-4 w-4" />
                AI Visibility
              </TabsTrigger>
              <TabsTrigger value="prompt" className="py-3 data-[state=active]:bg-white">
                <MessageSquare className="mr-2 h-4 w-4" />
                Prompt Monitoring
              </TabsTrigger>
              <TabsTrigger value="simulation" className="py-3 data-[state=active]:bg-white">
                <Bot className="mr-2 h-4 w-4" />
                AI Simulations
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="visibility" className="mt-0 border rounded-xl p-6 bg-white">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-2xl font-bold mb-4 text-purple-900">AI Visibility Analytics</h3>
                  <p className="text-gray-600 mb-6">
                    Track how AI search engines perceive and rank your content with comprehensive visibility metrics and trends.
                  </p>
                  <ul className="space-y-3">
                    {[
                      "Real-time visibility score tracking",
                      "E-E-A-T analysis and recommendations",
                      "Schema markup effectiveness monitoring",
                      "AI-specific content optimization tips",
                      "Competitive visibility benchmarking"
                    ].map((item, i) => (
                      <li key={i} className="flex items-start">
                        <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <Button className="mt-6 bg-purple-600 hover:bg-purple-700">
                    Learn more about AI Visibility
                    <ArrowUpRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
                <div className="bg-purple-100/50 p-4 rounded-lg border border-purple-200">
                  {/* Visibility Analytics Preview */}
                  <div className="bg-white rounded-lg shadow p-4 mb-4">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="font-semibold text-gray-900">AI Visibility Dashboard</h4>
                      <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-200">Live Data</Badge>
                    </div>
                    <div className="space-y-4">
                      {/* Graph Placeholder */}
                      <div className="h-32 bg-gradient-to-r from-purple-100 to-purple-200 rounded-md flex items-center justify-center">
                        <BarChart2 className="h-8 w-8 text-purple-600" />
                      </div>
                      
                      {/* Data Metrics */}
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { label: "AI Mentions", value: "+32%" },
                          { label: "Semantic Match", value: "76%" },
                          { label: "E-E-A-T Score", value: "91/100" }
                        ].map((metric, i) => (
                          <div key={i} className="bg-purple-50 rounded p-2 text-center">
                            <div className="text-purple-900 font-semibold">{metric.value}</div>
                            <div className="text-xs text-purple-700">{metric.label}</div>
                          </div>
                        ))}
                      </div>
                      
                      {/* Recommendations */}
                      <div className="border-t border-gray-100 pt-3">
                        <div className="flex items-center text-sm text-purple-800">
                          <Sparkles className="h-4 w-4 mr-2" />
                          <span>3 recommendations available</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="prompt" className="mt-0 border rounded-xl p-6 bg-white">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-2xl font-bold mb-4 text-purple-900">Prompt Monitoring & Optimization</h3>
                  <p className="text-gray-600 mb-6">
                    Track, test, and optimize your AI prompts to ensure consistent and high-quality results across different AI models.
                  </p>
                  <ul className="space-y-3">
                    {[
                      "Template creation and version tracking",
                      "A/B testing of prompt variations",
                      "Performance analytics and improvement suggestions",
                      "Integration with popular AI models (GPT-4o, Claude, etc.)",
                      "Collaborative prompt management"
                    ].map((item, i) => (
                      <li key={i} className="flex items-start">
                        <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <Button className="mt-6 bg-purple-600 hover:bg-purple-700">
                    Learn more about Prompt Monitoring
                    <ArrowUpRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
                <div className="bg-purple-100/50 p-4 rounded-lg border border-purple-200">
                  {/* Prompt Monitoring Preview */}
                  <div className="bg-white rounded-lg shadow p-4">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="font-semibold text-gray-900">Prompt Templates</h4>
                      <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Active</Badge>
                    </div>
                    
                    <div className="border border-gray-200 rounded-md p-3 mb-3 hover:border-purple-300 transition-colors cursor-pointer">
                      <div className="flex justify-between">
                        <h5 className="font-medium">Product Description Generator</h5>
                        <span className="text-xs text-gray-500">v2.3</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">Generate compelling product descriptions for e-commerce...</p>
                      <div className="flex items-center mt-2 text-xs text-gray-500">
                        <span className="mr-3">Success rate: 94%</span>
                        <span>Used 128 times</span>
                      </div>
                    </div>
                    
                    <div className="border border-gray-200 rounded-md p-3 mb-3 hover:border-purple-300 transition-colors cursor-pointer">
                      <div className="flex justify-between">
                        <h5 className="font-medium">SEO Content Optimizer</h5>
                        <span className="text-xs text-gray-500">v1.8</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">Analyze and optimize content for both SEO and AI readability...</p>
                      <div className="flex items-center mt-2 text-xs text-gray-500">
                        <span className="mr-3">Success rate: 89%</span>
                        <span>Used 75 times</span>
                      </div>
                    </div>
                    
                    <Button variant="outline" size="sm" className="w-full mt-2">
                      <Zap className="h-4 w-4 mr-1" />
                      Create New Template
                    </Button>
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="simulation" className="mt-0 border rounded-xl p-6 bg-white">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-2xl font-bold mb-4 text-purple-900">AI Search Simulations</h3>
                  <p className="text-gray-600 mb-6">
                    Test how AI search engines will interpret and rank your content before publishing with our advanced simulation tools.
                  </p>
                  <ul className="space-y-3">
                    {[
                      "Simulate AI search results for specific queries",
                      "Test content against multiple AI models",
                      "Identify content gaps and opportunities",
                      "Compare your content with competitors in AI results",
                      "Get actionable improvement recommendations"
                    ].map((item, i) => (
                      <li key={i} className="flex items-start">
                        <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <Button className="mt-6 bg-purple-600 hover:bg-purple-700">
                    Learn more about AI Simulations
                    <ArrowUpRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
                <div className="bg-purple-100/50 p-4 rounded-lg border border-purple-200">
                  {/* AI Simulation Preview */}
                  <div className="bg-white rounded-lg shadow p-4">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="font-semibold text-gray-900">AI Search Simulator</h4>
                      <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200">Simulate</Badge>
                    </div>
                    
                    <div className="border border-gray-200 rounded-md p-3 mb-4">
                      <div className="text-sm font-medium mb-2">Query Simulation</div>
                      <div className="flex items-center bg-gray-50 rounded border border-gray-200 p-2">
                        <Search className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm">"best eco-friendly products 2025"</span>
                      </div>
                      
                      <div className="mt-3">
                        <div className="text-xs text-gray-500 mb-1">Simulation Results:</div>
                        <div className="space-y-2">
                          <div className="p-2 bg-green-50 border border-green-100 rounded text-sm flex items-center">
                            <div className="h-2 w-2 rounded-full bg-green-500 mr-2"></div>
                            <span>Your content appears in results (Position: #3)</span>
                          </div>
                          <div className="p-2 bg-yellow-50 border border-yellow-100 rounded text-sm">
                            <div className="flex items-center">
                              <div className="h-2 w-2 rounded-full bg-yellow-500 mr-2"></div>
                              <span>Improvement opportunity: Add more specific product data</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <Button variant="outline" size="sm" className="w-full">
                      <Bot className="h-4 w-4 mr-1" />
                      Run New Simulation
                    </Button>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Success Metrics Section */}
      <section className="py-20 bg-purple-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:20px_20px]"></div>
        
        {/* Floating gradient orbs */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-purple-500 rounded-full filter blur-[80px] opacity-20"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500 rounded-full filter blur-[100px] opacity-20"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-white/10 text-white hover:bg-white/20 border-0">Real Results</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Driving Measurable AI Visibility Improvements
            </h2>
            <p className="text-purple-200 max-w-2xl mx-auto">
              Our customers see significant improvements in their AI search visibility and performance.
            </p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-8 max-w-5xl mx-auto">
            {[
              { stat: "87%", label: "Average Visibility Increase" },
              { stat: "3.2x", label: "More AI Search Mentions" },
              { stat: "68%", label: "Higher Click-Through Rate" },
              { stat: "45%", label: "Faster Content Optimization" }
            ].map((item, index) => (
              <div key={index} className="text-center p-6 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                <div className="text-4xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-200 to-blue-200">
                  {item.stat}
                </div>
                <p className="text-purple-200">{item.label}</p>
              </div>
            ))}
          </div>
          
          {/* Testimonial */}
          <div className="mt-16 max-w-4xl mx-auto bg-white/5 backdrop-blur-sm p-8 rounded-2xl border border-white/10">
            <div className="flex items-start gap-6">
              <div className="hidden md:block h-16 w-16 rounded-full bg-purple-300/30 flex-shrink-0"></div>
              <div>
                <p className="text-xl font-light italic mb-6 text-purple-100">
                  "Geopt completely transformed our content strategy for AI search. We've seen a 92% increase in AI mentions and a 3x growth in traffic from AI search engines. The insights from the platform are invaluable."
                </p>
                <div className="flex items-center">
                  <div>
                    <p className="font-semibold">Sarah Johnson</p>
                    <p className="text-purple-300 text-sm">Content Director, TechVision</p>
                  </div>
                  <div className="ml-auto flex">
                    {[1, 2, 3, 4, 5].map(n => (
                      <Star key={n} className="h-5 w-5 text-yellow-300 fill-yellow-300" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-purple-100 text-purple-800 hover:bg-purple-200 border-0">Pricing</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Choose the Perfect Plan for Your Needs
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              From solo creators to enterprise companies - we have a plan that will help you optimize your content for AI.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                name: "Solo",
                price: "$89",
                period: "per month",
                description: "Perfect for individual content creators and small blogs.",
                features: [
                  "2 Website Monitors",
                  "50 Tracked Prompts",
                  "Basic AI Simulation Tools",
                  "E-E-A-T Analysis",
                  "Weekly Reports"
                ],
                cta: "Get Started",
                popular: false
              },
              {
                name: "Startup",
                price: "$199",
                period: "per month",
                description: "Ideal for growing businesses and marketing teams.",
                features: [
                  "5 Website Monitors",
                  "150 Tracked Prompts",
                  "Full AI Simulation Suite",
                  "Advanced E-E-A-T Analysis",
                  "Daily Reports",
                  "Priority Support"
                ],
                cta: "Get Started",
                popular: true
              },
              {
                name: "Business",
                price: "$499",
                period: "per month",
                description: "For established businesses with significant online presence.",
                features: [
                  "15 Website Monitors",
                  "350 Tracked Prompts",
                  "Enterprise AI Tools",
                  "Custom Analytics Dashboard",
                  "API Access",
                  "Dedicated Account Manager"
                ],
                cta: "Contact Sales",
                popular: false
              }
            ].map((plan, index) => (
              <Card 
                key={index} 
                className={`relative overflow-hidden ${plan.popular ? 'border-purple-400 shadow-lg' : 'border-gray-200'}`}
              >
                {plan.popular && (
                  <div className="absolute top-0 right-0">
                    <div className="bg-purple-600 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                      MOST POPULAR
                    </div>
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <div className="mt-2">
                    <span className="text-3xl font-bold">{plan.price}</span>
                    <span className="text-gray-500 ml-1">{plan.period}</span>
                  </div>
                  <CardDescription className="mt-2">{plan.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start">
                        <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button 
                    className={`w-full ${plan.popular ? 'bg-purple-600 hover:bg-purple-700' : ''}`}
                    variant={plan.popular ? 'default' : 'outline'}
                    onClick={() => setLocation("/subscription")}
                  >
                    {plan.cta}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
          
          <div className="mt-10 text-center">
            <p className="text-gray-600">
              Need a custom plan? <a href="#" className="text-purple-600 font-medium hover:underline">Contact our sales team</a>
            </p>
          </div>
        </div>
      </section>
      
      {/* Demo Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-purple-100 text-purple-800 hover:bg-purple-200 border-0">Live Demo</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              See Geopt in Action
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Explore our interactive demo to see how Geopt can transform your content strategy.
            </p>
          </div>
          
          <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-md overflow-hidden border border-gray-200">
            <div className="flex border-b border-gray-200">
              <button 
                className={`px-6 py-3 font-medium text-sm ${activeDemo === 'prompt' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-gray-600 hover:text-purple-600'}`}
                onClick={() => setActiveDemo('prompt')}
              >
                Prompt Monitoring
              </button>
              <button 
                className={`px-6 py-3 font-medium text-sm ${activeDemo === 'visibility' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-gray-600 hover:text-purple-600'}`}
                onClick={() => setActiveDemo('visibility')}
              >
                AI Visibility
              </button>
              <button 
                className={`px-6 py-3 font-medium text-sm ${activeDemo === 'simulation' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-gray-600 hover:text-purple-600'}`}
                onClick={() => setActiveDemo('simulation')}
              >
                AI Simulation
              </button>
            </div>
            
            <div className="p-6">
              {activeDemo === 'prompt' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold">Product Description Generator</h3>
                    <Badge>Active Template</Badge>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <div className="text-sm font-medium mb-2">Prompt Template:</div>
                    <div className="bg-white p-3 rounded border border-gray-200 font-mono text-sm text-gray-800">
                      Generate a compelling product description for {'{product_name}'} with the following details:<br/>
                      - Key features: {'{features}'}<br/>
                      - Target audience: {'{audience}'}<br/>
                      - Price point: {'{price}'}<br/>
                      - Unique selling proposition: {'{usp}'}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm font-medium mb-2">Performance Metrics:</div>
                      <div className="bg-white p-3 rounded border border-gray-200">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <div className="text-xs text-gray-500">Success Rate</div>
                            <div className="text-lg font-semibold text-green-600">94%</div>
                          </div>
                          <div>
                            <div className="text-xs text-gray-500">Avg. Response Time</div>
                            <div className="text-lg font-semibold">1.3s</div>
                          </div>
                          <div>
                            <div className="text-xs text-gray-500">Usage Count</div>
                            <div className="text-lg font-semibold">587</div>
                          </div>
                          <div>
                            <div className="text-xs text-gray-500">Avg. Token Cost</div>
                            <div className="text-lg font-semibold">$0.032</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div>
                      <div className="text-sm font-medium mb-2">Recent Feedback:</div>
                      <div className="bg-white p-3 rounded border border-gray-200 space-y-2">
                        {[
                          { rating: 5, comment: "Perfect descriptions every time!" },
                          { rating: 4, comment: "Very good, but could use more emotional hooks." }
                        ].map((feedback, i) => (
                          <div key={i} className="flex items-center text-sm">
                            <div className="flex mr-2">
                              {Array.from({ length: 5 }).map((_, j) => (
                                <Star 
                                  key={j} 
                                  className={`h-3 w-3 ${j < feedback.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} 
                                />
                              ))}
                            </div>
                            <span className="text-gray-600">{feedback.comment}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <Button onClick={() => setLocation("/auth")} className="w-full">
                    Try Prompt Monitoring
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              )}
              
              {activeDemo === 'visibility' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold">AI Visibility Dashboard</h3>
                    <Badge variant="outline">techgadgets.com</Badge>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <div className="grid grid-cols-4 gap-4">
                      {[
                        { label: "Overall Score", value: "87/100", change: "+12%", trend: "up" },
                        { label: "AI Mentions", value: "345", change: "+28%", trend: "up" },
                        { label: "Schema Coverage", value: "96%", change: "+5%", trend: "up" },
                        { label: "E-E-A-T Score", value: "83/100", change: "+7%", trend: "up" }
                      ].map((metric, i) => (
                        <div key={i} className="bg-white p-3 rounded border border-gray-200">
                          <div className="text-xs text-gray-500 mb-1">{metric.label}</div>
                          <div className="flex justify-between items-center">
                            <div className="text-lg font-semibold">{metric.value}</div>
                            <div className={`text-xs font-medium ${metric.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                              {metric.change}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="bg-white p-4 rounded-lg border border-gray-200">
                    <div className="text-sm font-medium mb-3">AI Visibility Trend (Last 30 days)</div>
                    {/* Placeholder for chart */}
                    <div className="h-40 bg-gradient-to-r from-purple-100 via-purple-50 to-blue-100 rounded-lg flex items-center justify-center">
                      <BarChart2 className="h-8 w-8 text-purple-400" />
                    </div>
                  </div>
                  
                  <div className="bg-white p-4 rounded-lg border border-gray-200">
                    <div className="text-sm font-medium mb-3">Top Recommendations</div>
                    <ul className="space-y-2">
                      {[
                        "Add more structured data to your product pages",
                        "Improve E-E-A-T signals by adding author credentials",
                        "Fix missing semantic connections between related topics"
                      ].map((rec, i) => (
                        <li key={i} className="flex items-start p-2 bg-purple-50 rounded">
                          <Sparkles className="h-4 w-4 text-purple-600 mr-2 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <Button onClick={() => setLocation("/auth")} className="w-full">
                    Analyze Your Website
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              )}
              
              {activeDemo === 'simulation' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold">AI Search Simulator</h3>
                    <Badge variant="outline">Preview</Badge>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <div className="text-sm font-medium mb-2">Enter Query to Simulate:</div>
                    <div className="flex">
                      <div className="flex-grow bg-white rounded-l border-y border-l border-gray-200 flex items-center px-3">
                        <Search className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-gray-800">best eco-friendly tech products 2025</span>
                      </div>
                      <Button className="rounded-l-none">Simulate</Button>
                    </div>
                  </div>
                  
                  <div className="bg-white p-4 rounded-lg border border-gray-200">
                    <div className="text-sm font-medium mb-3">Simulation Results:</div>
                    <div className="space-y-3">
                      {[
                        { title: "Top 10 Eco-Friendly Tech Products of 2025", url: "techgadgets.com/eco-tech-2025", position: 3, yours: true },
                        { title: "The Best Sustainable Technology for 2025", url: "greentech.org/best-tech-2025", position: 1 },
                        { title: "2025 Eco-Friendly Tech Buyer's Guide", url: "ecoreview.net/tech-guide-2025", position: 2 }
                      ].map((result, i) => (
                        <div 
                          key={i} 
                          className={`p-3 rounded border ${result.yours ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'}`}
                        >
                          <div className="flex items-start">
                            <div className="mr-3 text-sm font-bold text-gray-500">#{result.position}</div>
                            <div>
                              <h4 className="text-blue-600 font-medium">{result.title}</h4>
                              <div className="text-xs text-green-800">{result.url}</div>
                              {result.yours && (
                                <Badge className="mt-1 bg-green-100 text-green-800 hover:bg-green-200 border-0">
                                  Your Content
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="bg-white p-4 rounded-lg border border-gray-200">
                    <div className="text-sm font-medium mb-2">Optimization Suggestions:</div>
                    <ul className="space-y-2">
                      <li className="flex items-start p-2 bg-yellow-50 rounded border border-yellow-100">
                        <Sparkles className="h-4 w-4 text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">Add more specific product comparisons to improve ranking position</span>
                      </li>
                      <li className="flex items-start p-2 bg-purple-50 rounded border border-purple-100">
                        <Sparkles className="h-4 w-4 text-purple-600 mr-2 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">Include more technical specifications with structured data markup</span>
                      </li>
                    </ul>
                  </div>
                  
                  <Button onClick={() => setLocation("/auth")} className="w-full">
                    Try AI Simulation
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 text-white overflow-hidden relative">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        </div>
        
        {/* Abstract decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full filter blur-[100px] opacity-20 transform translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-full filter blur-[100px] opacity-20 transform -translate-x-1/2 translate-y-1/2"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-6 bg-white/10 text-white hover:bg-white/20 border-0">Get Started Today</Badge>
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
              Ready to dominate in the AI-first search landscape?
            </h2>
            <p className="text-purple-100 mb-8 text-lg">
              Join thousands of forward-thinking companies already using Geopt to optimize their content for AI search engines and stay ahead of the competition.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={() => setLocation("/auth")} 
                size="lg" 
                className="bg-white text-purple-900 hover:bg-purple-50 relative overflow-hidden group"
              >
                <span className="relative z-10 flex items-center">
                  Start Your Free Trial
                  <Rocket className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </span>
                <span className="absolute inset-0 bg-gradient-to-r from-purple-100 to-blue-100 opacity-0 group-hover:opacity-100 transition-opacity"></span>
              </Button>
              <Button 
                onClick={() => setLocation("/subscription")}
                variant="outline" 
                size="lg" 
                className="border-white text-white hover:bg-white/10"
              >
                View Pricing Plans
              </Button>
            </div>
            <p className="text-sm text-purple-200 mt-4">No credit card required for trial. 14-day free access to all features.</p>
          </div>
        </div>
      </section>

      {/* Brands/Trust Signals */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold mb-4">Trusted by Forward-Thinking Companies</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Join hundreds of businesses already optimizing their content for the AI-first web
            </p>
          </div>
          
          <div className="flex flex-wrap justify-center items-center gap-x-12 gap-y-8">
            {[1, 2, 3, 4, 5].map((_, index) => (
              <div key={index} className="h-16 w-32 bg-gray-100 rounded-lg flex items-center justify-center">
                <div className="text-gray-400 font-semibold">LOGO</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4 flex items-center">
                <BrainCircuit className="mr-2 h-5 w-5 text-purple-400" />
                Geopt
              </h3>
              <p className="text-gray-400">
                Optimizing content for the AI-first web with advanced analytics and recommendations.
              </p>
              <div className="mt-4 flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                  </svg>
                </a>
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">AI Visibility Analytics</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Prompt Monitoring</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">AI Simulations</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">E-E-A-T Analysis</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Pricing</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Resources</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Guides</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">API Reference</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Support</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Contact</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Privacy</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Terms</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">© 2025 Geopt. All rights reserved.</p>
            <div className="mt-4 md:mt-0 flex items-center">
              <span className="text-gray-500 text-sm mr-2">Made with</span>
              <Sparkles className="h-4 w-4 text-purple-400" />
              <span className="text-gray-500 text-sm ml-2">for the AI-first web</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}