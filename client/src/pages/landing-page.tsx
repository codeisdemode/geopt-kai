import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, BarChart3, Search, Cpu, BrainCircuit, ArrowRight } from "lucide-react";

export default function LandingPage() {
  const [_, setLocation] = useLocation();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800 py-20 md:py-32 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col md:flex-row items-center">
            <div className="w-full md:w-1/2 md:pr-12 mb-12 md:mb-0">
              <div className="inline-block px-3 py-1 bg-purple-100 bg-opacity-20 rounded-full text-purple-100 text-sm font-medium mb-6">
                Generative Engine Optimization Platform
              </div>
              <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight mb-6">
                Optimize Your Content for AI <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-blue-300">Search Engines</span>
              </h1>
              <p className="text-lg text-purple-100 mb-8 max-w-lg">
                Geopt helps you optimize your web content for AI search engines with real-time monitoring, 
                competitive analysis, and actionable recommendations.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={() => setLocation("/auth")} 
                  size="lg" 
                  className="bg-white text-purple-900 hover:bg-purple-50"
                >
                  Get Started
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button 
                  onClick={() => setLocation("/subscription")}
                  variant="outline" 
                  size="lg" 
                  className="border-white text-white hover:bg-white/10"
                >
                  View Pricing
                </Button>
              </div>
            </div>
            <div className="w-full md:w-1/2">
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { icon: <BarChart3 className="h-6 w-6 text-purple-300" />, text: "AI Visibility Analytics" },
                    { icon: <Search className="h-6 w-6 text-purple-300" />, text: "E-E-A-T Analysis" },
                    { icon: <Cpu className="h-6 w-6 text-purple-300" />, text: "Prompt Monitoring" },
                    { icon: <BrainCircuit className="h-6 w-6 text-purple-300" />, text: "AI Simulators" }
                  ].map((item, index) => (
                    <div key={index} className="flex items-center p-3 rounded-lg bg-white/5 border border-white/10">
                      {item.icon}
                      <span className="ml-2 text-white font-medium">{item.text}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-6 bg-gradient-to-r from-purple-800 to-indigo-800 rounded-lg p-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-purple-200 text-sm">AI Visibility Score</span>
                    <span className="text-white font-medium">87/100</span>
                  </div>
                  <div className="w-full bg-purple-950 rounded-full h-2.5">
                    <div className="bg-gradient-to-r from-purple-300 to-blue-300 h-2.5 rounded-full" style={{ width: '87%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Optimize Your Content for the AI-First Web
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Geopt provides a comprehensive suite of tools to enhance your content's visibility
              and performance in AI-powered search engines.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                title: "Real-time AI Monitoring",
                description: "Track how AI engines interpret your content in real-time and get actionable insights.",
                icon: <BarChart3 className="h-10 w-10 text-purple-600" />
              },
              {
                title: "E-E-A-T Analysis",
                description: "Measure and improve your Experience, Expertise, Authoritativeness, and Trustworthiness.",
                icon: <CheckCircle className="h-10 w-10 text-purple-600" />
              },
              {
                title: "Schema Markup Optimization",
                description: "Enhance your content's structured data to improve AI comprehension and ranking.",
                icon: <Cpu className="h-10 w-10 text-purple-600" />
              },
              {
                title: "Competitive Analysis",
                description: "Compare your content's performance against competitors in AI-powered search results.",
                icon: <BarChart3 className="h-10 w-10 text-purple-600" />
              },
              {
                title: "AI Simulations",
                description: "Test how AI engines will interpret and rank your content before publishing.",
                icon: <BrainCircuit className="h-10 w-10 text-purple-600" />
              },
              {
                title: "Prompt Monitoring",
                description: "Track and optimize your prompts for different AI models to ensure consistent results.",
                icon: <Search className="h-10 w-10 text-purple-600" />
              }
            ].map((feature, index) => (
              <Card key={index} className="border border-gray-200 hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <div className="mb-4">{feature.icon}</div>
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-gray-600">{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-purple-900">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Ready to optimize your content for AI?
            </h2>
            <p className="text-purple-100 mb-8 text-lg">
              Join thousands of companies already using Geopt to improve their visibility and performance in AI search results.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={() => setLocation("/auth")} 
                size="lg" 
                className="bg-white text-purple-900 hover:bg-purple-50"
              >
                Get Started Free
              </Button>
              <Button 
                onClick={() => setLocation("/subscription")}
                variant="outline" 
                size="lg" 
                className="border-white text-white hover:bg-white/10"
              >
                View Pricing
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Trusted by Innovative Companies</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Join hundreds of businesses already optimizing their content for the AI-first web
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center justify-items-center">
            {[1, 2, 3, 4].map((_, index) => (
              <div key={index} className="h-16 w-32 bg-gray-300/30 rounded-lg flex items-center justify-center">
                <div className="text-gray-500 font-semibold">LOGO</div>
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
              <h3 className="text-xl font-bold mb-4">Geopt</h3>
              <p className="text-gray-400">
                Optimizing content for the AI-first web with advanced analytics and recommendations.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Features</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">API</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Integrations</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Resources</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Guides</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Support</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Contact</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Legal</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">© 2025 Geopt. All rights reserved.</p>
            <div className="flex space-x-4 mt-4 md:mt-0">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <span className="sr-only">Twitter</span>
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                </svg>
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <span className="sr-only">LinkedIn</span>
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <span className="sr-only">GitHub</span>
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}