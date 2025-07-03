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
      <section className="container mx-auto px-4 py-20 text-center">
        <Badge variant="secondary" className="mb-4">
          <Star className="w-3 h-3 mr-1" />
          Now with OpenAI o3 Advanced Reasoning
        </Badge>
        <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Optimize for the Age of AI Search
        </h1>
        <p className="text-xl text-slate-600 dark:text-slate-400 mb-8 max-w-3xl mx-auto">
          Transform your content strategy with advanced Generative Engine Optimization. 
          Monitor AI visibility, simulate responses, and get actionable insights to rank higher in AI-powered search.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" asChild className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
            <a href="/api/auth/google">
              <FaGoogle className="w-5 h-5 mr-2" />
              Start Free with Google
              <ArrowRight className="w-5 h-5 ml-2" />
            </a>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <a href="#features">Learn More</a>
          </Button>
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