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
import { FaGoogle } from "react-icons/fa";

export default function Landing() {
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
            background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
            animation: pulse 3s ease-in-out infinite;
          }
        `}</style>
        
        <Particles />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex items-center justify-between mb-12">
            <div className="flex items-center space-x-3">
              <GeoptLogo className="h-10 w-10 text-white" variant="white" />
              <span className="text-2xl font-bold text-white">Geopt</span>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" className="border-white/30 text-white hover:bg-white/10" asChild>
                <a href="/auth">Sign In</a>
              </Button>
              <Button className="bg-white text-indigo-900 hover:bg-gray-100" asChild>
                <a href="/api/auth/google">
                  <FaGoogle className="w-4 h-4 mr-2" />
                  Get Started Free
                </a>
              </Button>
            </div>
          </div>
          
          <div className="text-center">
            <Badge className="bg-indigo-800/50 text-indigo-200 hover:bg-indigo-700/50 mb-6">
              <Star className="w-4 h-4 mr-2 text-yellow-400" />
              Now with OpenAI o3 Advanced Reasoning
            </Badge>
            
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
              Optimize for the
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400">
                Age of AI Search
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-indigo-200 mb-10 max-w-4xl mx-auto leading-relaxed">
              The first platform to monitor, analyze, and optimize your content visibility across 
              ChatGPT, Claude, Perplexity, and other generative AI engines.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Button 
                size="lg" 
                className={`group bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 text-white text-lg px-8 py-4 ${showPulse ? 'glow' : ''}`}
                asChild
              >
                <a href="/api/auth/google">
                  <FaGoogle className="w-5 h-5 mr-2" />
                  Start Free with Google
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </a>
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="border-white/30 text-white hover:bg-white/10 text-lg px-8 py-4"
                onClick={() => setActiveDemo("prompt")}
              >
                <Rocket className="mr-2 h-5 w-5" />
                See Demo
              </Button>
            </div>
            
            {/* Key Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-2xl mx-auto">
              <div className="text-center">
                <div className="text-3xl font-bold text-cyan-400 mb-2">{animatedCount}%</div>
                <div className="text-sm text-indigo-200">Average Visibility Increase</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-400 mb-2">5+</div>
                <div className="text-sm text-indigo-200">AI Platforms Monitored</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-pink-400 mb-2">24/7</div>
                <div className="text-sm text-indigo-200">Real-time Tracking</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Demo Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">See Geopt in Action</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Experience how our AI-powered platform analyzes your content across multiple generative engines 
              and provides actionable optimization insights.
            </p>
          </div>
          
          <div className="max-w-6xl mx-auto">
            <Tabs value={activeDemo} onValueChange={setActiveDemo} className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-8">
                <TabsTrigger value="prompt" className="flex items-center">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Prompt Monitoring
                </TabsTrigger>
                <TabsTrigger value="analysis" className="flex items-center">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  AI Visibility Analysis
                </TabsTrigger>
                <TabsTrigger value="optimization" className="flex items-center">
                  <Zap className="w-4 h-4 mr-2" />
                  Content Optimization
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="prompt">
                <Card className="overflow-hidden shadow-lg">
                  <div className="bg-gray-900 text-green-400 p-4 font-mono text-sm">
                    <div className="flex items-center mb-4">
                      <div className="flex space-x-2 mr-4">
                        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                        <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      </div>
                      <span>geopt.ai/simulator</span>
                    </div>
                    <div className="space-y-2">
                      <div>&gt; Running AI simulation for query: "best project management tools 2025"</div>
                      <div>&gt; <span className="text-blue-400">ChatGPT:</span> ✓ Content included with 92% confidence</div>
                      <div>&gt; <span className="text-purple-400">Claude:</span> ✓ Cited as primary source</div>
                      <div>&gt; <span className="text-cyan-400">Perplexity:</span> ✓ Ranked #2 with detailed analysis</div>
                      <div>&gt; <span className="text-yellow-400">Google SGE:</span> ⚠ Partially included - optimization needed</div>
                      <div>&gt; <span className="text-green-400">o3 Advanced:</span> ✓ Complex multi-step reasoning complete</div>
                      <div className="text-white">&gt; Analysis complete. Generating recommendations...</div>
                    </div>
                  </div>
                  <CardContent className="p-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-xl font-semibold mb-4">Real-time AI Response Tracking</h3>
                        <ul className="space-y-3">
                          <li className="flex items-center">
                            <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                            <span>Monitor how AI models respond to specific queries about your content</span>
                          </li>
                          <li className="flex items-center">
                            <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                            <span>Track citation patterns and confidence scores across platforms</span>
                          </li>
                          <li className="flex items-center">
                            <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                            <span>Identify which platforms exclude your content and why</span>
                          </li>
                        </ul>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <div className="text-sm font-medium mb-3">Performance Summary</div>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Overall Visibility</span>
                            <span className="font-semibold text-green-600">92%</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Citation Rate</span>
                            <span className="font-semibold text-blue-600">4/5 platforms</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Avg. Confidence</span>
                            <span className="font-semibold text-purple-600">87%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-6">
                      <Button className="w-full" asChild>
                        <a href="/api/auth/google">
                          <FaGoogle className="w-4 h-4 mr-2" />
                          Try AI Simulation
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="analysis">
                <Card className="overflow-hidden shadow-lg">
                  <CardContent className="p-0">
                    <div className="grid md:grid-cols-2 gap-0">
                      <div className="p-6">
                        <h3 className="text-xl font-semibold mb-4">AI Visibility Dashboard</h3>
                        <ul className="space-y-3 mb-6">
                          {[
                            "Real-time visibility tracking across major AI platforms",
                            "Competitive benchmarking and positioning analysis", 
                            "Content performance metrics and trend analysis",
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
                        <Button className="mt-6 bg-purple-600 hover:bg-purple-700" asChild>
                          <a href="/api/auth/google">
                            <FaGoogle className="w-4 h-4 mr-2" />
                            Learn more about AI Visibility
                            <ArrowUpRight className="ml-2 h-4 w-4" />
                          </a>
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
                              <BarChart2 className="h-8 w-8 text-purple-500" />
                            </div>
                            
                            {/* Platform Status */}
                            <div className="grid grid-cols-2 gap-3">
                              {[
                                { name: "ChatGPT", status: "high", color: "green" },
                                { name: "Claude", status: "medium", color: "yellow" },
                                { name: "Perplexity", status: "high", color: "green" },
                                { name: "Google SGE", status: "low", color: "red" }
                              ].map(platform => (
                                <div key={platform.name} className="bg-gray-50 p-2 rounded text-center">
                                  <div className="text-xs font-medium text-gray-600">{platform.name}</div>
                                  <div className={`text-sm font-bold text-${platform.color}-600 capitalize`}>
                                    {platform.status}
                                  </div>
                                </div>
                              ))}
                            </div>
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
                        
                        <Button className="w-full" asChild>
                          <a href="/api/auth/google">
                            <FaGoogle className="w-4 h-4 mr-2" />
                            Analyze Your Website
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </a>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="optimization">
                <Card className="overflow-hidden shadow-lg">
                  <CardContent className="p-6">
                    <div className="grid md:grid-cols-2 gap-8">
                      <div>
                        <h3 className="text-xl font-semibold mb-4">Content Optimization Engine</h3>
                        <p className="text-gray-600 mb-6">
                          Get specific, actionable recommendations to improve your content's performance 
                          across different AI platforms based on their unique ranking factors.
                        </p>
                        
                        <div className="bg-blue-50 p-4 rounded-lg mb-4">
                          <div className="flex items-start">
                            <Bot className="h-5 w-5 text-blue-600 mr-3 mt-0.5" />
                            <div>
                              <div className="font-medium text-blue-900">AI-Powered Analysis</div>
                              <div className="text-sm text-blue-700">
                                Our algorithms analyze content structure, semantic relationships, 
                                and E-E-A-T signals to provide platform-specific recommendations.
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {/* Sample Query Results */}
                        <div className="bg-white border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="font-medium">Query: "sustainable fashion brands 2025"</div>
                            <Badge className="bg-green-100 text-green-800">92% Match</Badge>
                          </div>
                          
                          <div className="space-y-3 text-sm">
                            <div className="flex items-center justify-between p-2 bg-green-50 rounded">
                              <span>✓ Content included by ChatGPT</span>
                              <span className="text-green-600 font-medium">Position #2</span>
                            </div>
                            <div className="flex items-center justify-between p-2 bg-blue-50 rounded">
                              <span>✓ Cited by Perplexity AI</span>
                              <span className="text-blue-600 font-medium">Primary Source</span>
                            </div>
                            <div className="flex items-center justify-between p-2 bg-yellow-50 rounded">
                              <span>⚠ Partially included by Google SGE</span>
                              <span className="text-yellow-600 font-medium">Needs FAQ</span>
                            </div>
                          </div>
                          
                          <div className="mt-4 pt-3 border-t">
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
                          
                          <Button className="w-full" asChild>
                            <a href="/api/auth/google">
                              <FaGoogle className="w-4 h-4 mr-2" />
                              Try AI Simulation
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </a>
                          </Button>
                        </div>
                      </div>
                      
                      <div className="space-y-6">
                        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-lg">
                          <h4 className="font-semibold mb-4 flex items-center">
                            <Code className="h-5 w-5 mr-2 text-indigo-600" />
                            Technical Optimization
                          </h4>
                          <ul className="space-y-3">
                            {[
                              "Schema markup recommendations",
                              "Semantic structure improvements", 
                              "Entity relationship mapping",
                              "Content freshness optimization"
                            ].map((item, i) => (
                              <li key={i} className="flex items-center">
                                <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                                <span className="text-sm">{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        
                        <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-lg">
                          <h4 className="font-semibold mb-4 flex items-center">
                            <FileCheck className="h-5 w-5 mr-2 text-purple-600" />
                            Content Strategy
                          </h4>
                          <ul className="space-y-3">
                            {[
                              "E-E-A-T signal enhancement",
                              "Question-based content formatting",
                              "Citation and reference optimization",
                              "Competitive gap analysis"
                            ].map((item, i) => (
                              <li key={i} className="flex items-center">
                                <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                                <span className="text-sm">{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        
                        <div className="bg-gradient-to-br from-cyan-50 to-blue-50 p-6 rounded-lg">
                          <h4 className="font-semibold mb-4 flex items-center">
                            <Glasses className="h-5 w-5 mr-2 text-cyan-600" />
                            Performance Monitoring
                          </h4>
                          <ul className="space-y-3">
                            {[
                              "Real-time visibility tracking",
                              "Automated change detection",
                              "Performance alerting system",
                              "ROI measurement tools"
                            ].map((item, i) => (
                              <li key={i} className="flex items-center">
                                <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                                <span className="text-sm">{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Choose the plan that fits your needs. Start with our free tier and upgrade as you grow.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                name: "Solo",
                price: 89,
                description: "Perfect for individuals and small websites",
                features: [
                  "2 website monitors",
                  "50 tracked prompts",
                  "Basic AI simulations",
                  "Weekly reports",
                  "Email support"
                ],
                popular: false,
                color: "blue"
              },
              {
                name: "Startup", 
                price: 199,
                description: "Ideal for growing businesses",
                features: [
                  "5 website monitors",
                  "150 tracked prompts", 
                  "Advanced AI simulations",
                  "Daily reports",
                  "Priority support",
                  "GEO analysis tools"
                ],
                popular: true,
                color: "purple"
              },
              {
                name: "Business",
                price: 499,
                description: "For agencies and enterprises", 
                features: [
                  "15 website monitors",
                  "350 tracked prompts",
                  "o3 advanced reasoning",
                  "Real-time alerts",
                  "Dedicated support",
                  "Custom integrations"
                ],
                popular: false,
                color: "indigo"
              }
            ].map((plan, index) => (
              <Card key={index} className={`relative overflow-hidden ${plan.popular ? 'ring-2 ring-purple-500 shadow-xl scale-105' : 'shadow-lg'}`}>
                {plan.popular && (
                  <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-center py-2 text-sm font-medium">
                    Most Popular
                  </div>
                )}
                <CardHeader className={`${plan.popular ? 'pt-12' : 'pt-6'}`}>
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className={`text-4xl font-bold text-${plan.color}-600`}>
                    ${plan.price}
                    <span className="text-lg text-gray-500">/month</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-3">
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center">
                        <CheckCircle className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button 
                    className={`w-full ${plan.popular ? `bg-gradient-to-r from-${plan.color}-600 to-purple-600 hover:from-${plan.color}-700 hover:to-purple-700` : ''}`}
                    variant={plan.popular ? "default" : "outline"}
                    asChild
                  >
                    <a href="/api/auth/google">
                      <FaGoogle className="w-4 h-4 mr-2" />
                      Get Started
                    </a>
                  </Button>
                </CardFooter>
              </Card>
            ))}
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

      {/* Final CTA */}
      <section className="py-20 bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800 text-white text-center">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold mb-6">Ready to Dominate AI Search?</h2>
          <p className="text-xl text-indigo-200 mb-10 max-w-3xl mx-auto">
            Join the next generation of businesses optimizing for AI-powered search engines. 
            Start monitoring, analyzing, and improving your AI visibility today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 text-lg px-8 py-4" asChild>
              <a href="/api/auth/google">
                <FaGoogle className="w-5 h-5 mr-2" />
                Start Your Free Trial
                <ArrowRight className="ml-2 h-5 w-5" />
              </a>
            </Button>
            <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 text-lg px-8 py-4" asChild>
              <a href="/auth">View Demo</a>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <GeoptLogo className="h-8 w-8" variant="white" />
                <span className="text-xl font-bold">Geopt</span>
              </div>
              <p className="text-gray-400 text-sm">
                The first platform for Generative Engine Optimization. 
                Optimize your content for AI-powered search.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition-colors">API</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Integrations</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Resources</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2025 Geopt. All rights reserved. Generative Engine Optimization Platform.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}