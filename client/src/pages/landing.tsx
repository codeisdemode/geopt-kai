import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GeoptLogo } from "@/components/ui/geopt-logo";
import { ArrowRight, CheckCircle, BarChart3, Brain, Search, Users, Star, Globe } from "lucide-react";
import { FaGoogle } from "react-icons/fa";

export default function Landing() {
  const features = [
    {
      icon: <Brain className="h-6 w-6" />,
      title: "AI-Powered Analysis",
      description: "Advanced OpenAI o3 reasoning for complex GEO optimization with multi-step analysis"
    },
    {
      icon: <Search className="h-6 w-6" />,
      title: "Multi-Platform Simulation",
      description: "Test how ChatGPT, Perplexity, Google SGE, and Bing interpret your content"
    },
    {
      icon: <BarChart3 className="h-6 w-6" />,
      title: "Real-Time Monitoring",
      description: "Track prompt performance and AI visibility across generative engines"
    },
    {
      icon: <Globe className="h-6 w-6" />,
      title: "Content Optimization",
      description: "Get actionable recommendations based on latest GEO research"
    }
  ];

  const plans = [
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
      popular: false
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
      popular: true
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
      popular: false
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <header className="border-b bg-white/50 dark:bg-slate-950/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <GeoptLogo className="h-8 w-8" />
            <span className="font-bold text-xl">Geopt</span>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="ghost" asChild>
              <a href="/login">Sign In</a>
            </Button>
            <Button asChild>
              <a href="/api/auth/google">
                <FaGoogle className="w-4 h-4 mr-2" />
                Get Started
              </a>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-purple-50 to-cyan-50 dark:from-blue-950/20 dark:via-purple-950/20 dark:to-cyan-950/20"></div>
        <div className="absolute inset-0">
          {/* Animated background shapes */}
          <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-40 right-10 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-cyan-400/10 rounded-full blur-3xl animate-pulse delay-500"></div>
        </div>
        
        <div className="relative container mx-auto px-4 py-24 text-center">
          <Badge variant="secondary" className="mb-6 bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-blue-200 dark:border-blue-800">
            <Star className="w-3 h-3 mr-1 text-yellow-500" />
            Now with OpenAI o3 Advanced Reasoning
          </Badge>
          
          <h1 className="text-6xl md:text-7xl font-bold mb-8 leading-tight">
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent">
              Dominate
            </span>
            <br />
            <span className="text-slate-800 dark:text-slate-200">AI Search</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-400 mb-12 max-w-4xl mx-auto leading-relaxed">
            The first platform to optimize your content for ChatGPT, Claude, Perplexity, and next-gen AI engines. 
            <span className="font-semibold text-slate-800 dark:text-slate-200"> Monitor visibility, simulate responses, dominate rankings.</span>
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-16">
            <Button size="lg" asChild className="group bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-lg px-8 py-4 shadow-xl hover:shadow-2xl transition-all duration-300">
              <a href="/api/auth/google">
                <FaGoogle className="w-5 h-5 mr-3" />
                Start Free with Google
                <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform" />
              </a>
            </Button>
            <Button size="lg" variant="outline" asChild className="text-lg px-8 py-4 border-2 hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <a href="#demo">
                <span className="mr-2">🚀</span>
                See Demo
              </a>
            </Button>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">5+</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">AI Platforms</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">98%</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">Accuracy Rate</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-cyan-600 mb-2">24/7</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">Monitoring</div>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Section */}
      <section id="demo" className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">See Geopt in Action</h2>
          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Watch how we analyze your content across multiple AI platforms and provide actionable insights
          </p>
        </div>
        
        <div className="max-w-6xl mx-auto">
          <Card className="overflow-hidden shadow-2xl border-0 bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-800">
            <CardContent className="p-0">
              <div className="bg-slate-800 text-white p-4 flex items-center space-x-2">
                <div className="flex space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                </div>
                <span className="ml-4 text-sm font-mono">geopt.ai/simulator</span>
              </div>
              <div className="p-8">
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  <div>
                    <h3 className="text-2xl font-bold mb-4">AI Response Simulation</h3>
                    <ul className="space-y-3">
                      <li className="flex items-center">
                        <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                        <span>OpenAI GPT-4o Analysis</span>
                      </li>
                      <li className="flex items-center">
                        <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                        <span>Google SGE Simulation</span>
                      </li>
                      <li className="flex items-center">
                        <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                        <span>Perplexity AI Testing</span>
                      </li>
                      <li className="flex items-center">
                        <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                        <span>OpenAI o3 Advanced Reasoning</span>
                      </li>
                    </ul>
                  </div>
                  <div className="bg-slate-900 rounded-lg p-6 text-green-400 font-mono text-sm">
                    <div className="mb-2">&gt; Analyzing content for query: "best productivity tools 2025"</div>
                    <div className="mb-2">&gt; <span className="text-blue-400">OpenAI GPT-4o:</span> ✓ Content included with 85% confidence</div>
                    <div className="mb-2">&gt; <span className="text-purple-400">Perplexity:</span> ✓ Ranked #3 with citation</div>
                    <div className="mb-2">&gt; <span className="text-cyan-400">Google SGE:</span> ⚠ Not included - needs FAQ section</div>
                    <div>&gt; <span className="text-yellow-400">o3 Advanced:</span> ✓ Complex reasoning analysis complete</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold mb-4">Powerful GEO Features</h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Everything you need to succeed in the new era of AI-powered search and content discovery
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center text-white mb-4">
                  {feature.icon}
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>{feature.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section className="container mx-auto px-4 py-20 bg-white/50 dark:bg-slate-900/50">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold mb-4">Simple, Transparent Pricing</h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Choose the plan that fits your needs. Start free and upgrade as you grow.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((plan, index) => (
            <Card key={index} className={`relative ${plan.popular ? 'ring-2 ring-blue-500 shadow-xl' : 'shadow-lg'}`}>
              {plan.popular && (
                <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-blue-500 to-purple-500">
                  Most Popular
                </Badge>
              )}
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <div className="text-4xl font-bold text-blue-600">
                  ${plan.price}
                  <span className="text-lg text-slate-500">/month</span>
                </div>
                <CardDescription>{plan.description}</CardDescription>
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
                <Button 
                  className={`w-full ${plan.popular ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700' : ''}`}
                  variant={plan.popular ? "default" : "outline"}
                  asChild
                >
                  <a href="/api/auth/google">
                    <FaGoogle className="w-4 h-4 mr-2" />
                    Get Started
                  </a>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to Dominate AI Search?</h2>
        <p className="text-xl text-slate-600 dark:text-slate-400 mb-8 max-w-2xl mx-auto">
          Join forward-thinking businesses already optimizing for generative engines
        </p>
        <Button size="lg" asChild className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
          <a href="/api/auth/google">
            <FaGoogle className="w-5 h-5 mr-2" />
            Start Your Free Trial
            <ArrowRight className="w-5 h-5 ml-2" />
          </a>
        </Button>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white/50 dark:bg-slate-950/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <GeoptLogo className="h-6 w-6" />
              <span className="font-semibold">Geopt</span>
            </div>
            <p className="text-sm text-slate-500">
              © 2025 Geopt. All rights reserved. Generative Engine Optimization Platform.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}