import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { 
  Globe, 
  Download, 
  RotateCw, 
  CheckCircle2, 
  XCircle,
  MessageSquareWarning,
  Server,
  LucideIcon
} from 'lucide-react';

// Import CMS Icons from React Icons
// We're importing directly rather than using the actual imports since this is a simulation
// In a real implementation, these would be properly imported from react-icons/si
const WordPressIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
    <path d="M21.469 6.825c.84 1.537 1.318 3.3 1.318 5.175 0 3.979-2.156 7.456-5.363 9.325l3.295-9.527c.615-1.54.82-2.771.82-3.864 0-.405-.026-.78-.07-1.11m-7.981.105c.647-.03 1.232-.105 1.232-.105.582-.075.514-.93-.067-.899 0 0-1.755.135-2.88.135-1.064 0-2.85-.15-2.85-.15-.585-.03-.661.855-.075.885 0 0 .54.06 1.117.09l1.66 4.559-2.331 6.983-3.878-11.543c.649-.03 1.222-.09 1.222-.09.585-.075.516-.93-.065-.899 0 0-1.746.138-2.874.138-.2 0-.438-.008-.69-.015C4.911 3.15 8.235 1.215 12 1.215c2.809 0 5.365 1.072 7.286 2.833-.046-.003-.091-.009-.141-.009-1.06 0-1.812.923-1.812 1.914 0 .89.513 1.643 1.06 2.531.411.72.89 1.643.89 2.977 0 .915-.354 1.994-.821 3.479l-1.075 3.585-3.9-11.61.001.014zM12 22.784c-1.059 0-2.081-.153-3.048-.437l3.237-9.406 3.315 9.087c.024.053.05.101.078.149-1.12.393-2.325.609-3.582.609M1.211 12c0-1.564.336-3.05.935-4.39L7.29 21.709C3.694 19.96 1.212 16.271 1.211 12M12 0C5.385 0 0 5.385 0 12s5.385 12 12 12 12-5.385 12-12S18.615 0 12 0" />
  </svg>
);

const ShopifyIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
    <path d="M15.337 3.574c-.073-.014-.114.02-.14.044l-.22.032c-.053.075-.16.21-.273.368-.172.24-.406.555-.513.716-.007-.075-.023-.297-.035-.461-.016-.225-.027-.387-.033-.435-.008-.06-.04-.086-.068-.1-.32-.158-.502-.245-.685-.288-.266-.061-.471-.06-.67.01-.673.248-1.313.764-1.844 1.18a16.73 16.73 0 0 0-1.441 1.185c-.405.094-.814.174-1.119.228-.776.139-1.348.198-1.348.198l-.456.063v.064l5.694 1.57-.24 1.001s-.584.18-1.47.4c-1.326.33-1.311.344-1.486.938a35.728 35.728 0 0 1-.248.956c-.092.341-.205.765-.368 1.35l-1.515 5.672c-.008.023-.006.042.001.06 3.948 1.072 6.557.625 8.093-1.14 1.75-2.007 1.7-5.339 1.557-7.156-.15-1.954-.537-6.516-.537-6.516s-1.364-.182-2.061-.24zm.764 1.12s.012 0 .025.004l.016.011c.004.004.006.01.008.016 0 .001-.004.015-.012.037l-.125.313a.337.337 0 0 0-.12.082.334.334 0 0 0 .12.082c.004.084.01.171.012.259.103.237.283.395.541.575.09.062.193.139.32.24.105.083.312.317.308.667a1.852 1.852 0 0 1-.061.396c-.025.101-.072.27-.072.27-.234.82-.734 1.724-1.006 2.14-.167.256-.333.422-.42.487-.125.093-.4.295-.693.299-.382.004-.696-.194-.922-.584a1.478 1.478 0 0 1-.157-.623 1.545 1.545 0 0 1 .025-.394c.03-.17.11-.396.11-.396.121-.404.272-.76.39-1.046.115-.277.201-.486.201-.486.03-.096.057-.175.064-.234.011-.083.006-.119.006-.119-.015-.149-.199-.245-.373-.337-.146-.077-.297-.15-.4-.296-.118-.169-.23-.448-.23-.448-.121-.387-.121-.584-.061-.765.002-.007.009-.015.009-.015-.1.005-.205.009-.313.013l-.196.007c-.052.003-.1.005-.14.008l.093-.247c.196-.517.44-1.142.502-1.317.005-.012.013-.019.022-.025a.078.078 0 0 1 .036-.005c.264.02.85.066 1.395.11l.61.05c.209.018.392.034.517.046h.001m-3.085 2.99c-.077 0-.153.005-.229.016a3.516 3.516 0 0 0-2.505 1.642c-.613 1.004-.872 2.219-.733 3.41.02.176.068.352.13.515.3.79 1.088 1.156 1.83 1.21.077.006.154.01.231.01.476 0 .982-.127 1.357-.537.32-.35.555-.797.712-1.287.148-.459.252-.933.328-1.408.074-.468.13-.941.165-1.415a7.98 7.98 0 0 0-.081-1.582c-.138-.793-.739-1.327-1.205-1.574zm.08.91c.363 0 .628.29.628.649 0 .358-.265.648-.628.648-.362 0-.628-.29-.628-.648 0-.359.266-.649.628-.649zm-6.012 2.498c-.02.008-.022.029-.004.05L9.54 15.694l.007.008c.124.099.248.172.371.215.58.206 1.169.187 1.738-.094.2-.097.386-.234.543-.392a.093.093 0 0 0 .01-.012 6.025 6.025 0 0 0-.007-.015l-.01-.023c-.029-.064-.062-.134-.1-.208-.083-.17-.185-.377-.292-.59-.107-.21-.22-.426-.32-.612l-.158-.288-.044-.08-.007-.012a.22.22 0 0 0-.026-.038c-1.056-.83-2.067-1.382-3.16-1.723" fill="currentColor"/>
  </svg>
);

const WixIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
    <path d="M21.768 0H2.232C1 0 0 1 0 2.232v19.536C0 23 1 24 2.232 24h19.536C23 24 24 23 24 21.768V2.232C24 1 23 0 21.768 0zM11.033 14.385L9.041 10.54 7.121 14.48l-1.346-7.463h2.236l.533 4.475 1.922-4.475 1.921 4.475.534-4.475h2.236l-1.346 7.464-1.92-3.844-1.858 3.749zm5.436 0l2.759-7.369h2.426L24 14.385h-2.235l-.347-1.244h-2.445l-.346 1.244H16.47z"/>
    <path d="M19.52 11.711l.726-2.561.725 2.561H19.52z"/>
  </svg>
);

const SquarespaceIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
    <path d="M12 1.921L.307 13.614 1.728 15.04 12 4.767 22.272 15.04l1.421-1.426L12 1.92zM1.728 8.955l1.421 1.426 8.851-8.851 8.851 8.85 1.421-1.425L12 .307l-10.272 8.65zm20.544 6.085L12 24.307.307 15.04l1.421-1.426L12 23.886l10.272-10.272 1.421 1.426z"/>
  </svg>
);

const WebflowIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
    <path d="M17.802 8.56s-1.946 6.103-2.105 6.607c-.133-.472-1.724-6.607-1.724-6.607h-3.718s-1.724 6.136-1.883 6.607c-.133-.471-2.105-6.607-2.105-6.607H3.012L5.687 18h3.559s1.67-5.665 1.78-6.046c.08.318 1.735 6.046 1.735 6.046h3.559l2.77-9.44h-3.288zM12 2.25c-5.376 0-9.75 4.374-9.75 9.75s4.374 9.75 9.75 9.75 9.75-4.374 9.75-9.75S17.376 2.25 12 2.25zm0 18C7.313 20.25 3.5 16.437 3.5 12S7.313 3.75 12 3.75 20.5 7.563 20.5 12 16.687 20.25 12 20.25z"/>
  </svg>
);

interface CmsIntegration {
  id: string;
  name: string;
  icon: React.FC;
  description: string;
  category: 'popular' | 'ecommerce' | 'headless' | 'custom';
  features: string[];
  installationSteps: string[];
  status: 'not-installed' | 'installed' | 'configured';
  docsUrl: string;
  version?: string;
}

const CMS_INTEGRATIONS: CmsIntegration[] = [
  {
    id: 'wordpress',
    name: 'WordPress',
    icon: WordPressIcon,
    description: 'Seamlessly optimize your WordPress content for AI search engines with our official plugin.',
    category: 'popular',
    features: [
      'One-click schema markup implementation',
      'AI preview directly in post editor',
      'Bulk content optimization',
      'E-E-A-T score analysis',
      'Custom prompt templates'
    ],
    installationSteps: [
      'Install the Geopt plugin from WordPress repository',
      'Connect your Geopt account using API key',
      'Configure which post types to optimize',
      'Set up automated schema markup'
    ],
    status: 'not-installed',
    docsUrl: '/docs/integrations/wordpress'
  },
  {
    id: 'shopify',
    name: 'Shopify',
    icon: ShopifyIcon,
    description: 'Enhance product visibility in AI search with our Shopify app for improved product discovery.',
    category: 'ecommerce',
    features: [
      'Product schema optimization',
      'AI-friendly product descriptions',
      'Bulk product optimization',
      'Collection page enhancement',
      'Custom field mapping for structured data'
    ],
    installationSteps: [
      'Install Geopt app from Shopify App Store',
      'Connect your Geopt account',
      'Select product collections to optimize',
      'Configure product schema settings'
    ],
    status: 'not-installed',
    docsUrl: '/docs/integrations/shopify'
  },
  {
    id: 'wix',
    name: 'Wix',
    icon: WixIcon,
    description: 'Optimize your Wix website for AI search engines with our official app integration.',
    category: 'popular',
    features: [
      'Automated schema markup',
      'Page-by-page optimization',
      'Blog post enhancement',
      'E-E-A-T score improvement',
      'Real-time AI preview'
    ],
    installationSteps: [
      'Install Geopt app from Wix App Market',
      'Connect your Geopt account',
      'Select pages to optimize',
      'Configure schema settings'
    ],
    status: 'not-installed',
    docsUrl: '/docs/integrations/wix'
  },
  {
    id: 'squarespace',
    name: 'Squarespace',
    icon: SquarespaceIcon,
    description: 'Make your Squarespace website AI-friendly with our code injection solution.',
    category: 'popular',
    features: [
      'Custom code injection',
      'Schema markup templates',
      'Page-specific optimization',
      'Content enhancement recommendations',
      'Manual implementation guide'
    ],
    installationSteps: [
      'Access your Squarespace Advanced Settings',
      'Add Geopt tracking code to site header',
      'Insert schema markup to individual pages',
      'Connect to Geopt via API key'
    ],
    status: 'not-installed',
    docsUrl: '/docs/integrations/squarespace'
  },
  {
    id: 'webflow',
    name: 'Webflow',
    icon: WebflowIcon,
    description: 'Enhance your Webflow site for AI search engines with our custom code integration.',
    category: 'popular',
    features: [
      'Custom code integration',
      'Pre-built schema templates',
      'Site-wide optimization',
      'Page-specific enhancements',
      'Designer-friendly implementation'
    ],
    installationSteps: [
      'Access your Webflow project settings',
      'Add Geopt code to site header',
      'Configure page-specific schema in custom code',
      'Connect to Geopt via API key'
    ],
    status: 'not-installed',
    docsUrl: '/docs/integrations/webflow'
  }
];

interface CMSIntegrationsProps {
  className?: string;
}

export default function CMSIntegrations({ className = '' }: CMSIntegrationsProps) {
  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const { toast } = useToast();
  
  // Sample website data for demonstration
  const [websites, setWebsites] = useState<{ id: number; name: string; url: string; cms?: string }[]>([
    { id: 1, name: 'Tech Blog', url: 'https://techblog.example.com', cms: 'wordpress' },
    { id: 2, name: 'Online Store', url: 'https://store.example.com', cms: 'shopify' },
    { id: 3, name: 'Portfolio', url: 'https://portfolio.example.com' }
  ]);
  
  // Integration statuses (in a real app, this would be fetched from the API)
  const [integrationStatuses, setIntegrationStatuses] = useState<Record<string, CmsIntegration['status']>>({
    wordpress: 'installed',
    shopify: 'configured',
  });
  
  // Filter integrations based on active tab and search query
  const getFilteredIntegrations = () => {
    return CMS_INTEGRATIONS.filter(integration => {
      const matchesTab = activeTab === 'all' || integration.category === activeTab;
      const matchesSearch = 
        searchQuery === '' || 
        integration.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        integration.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchesTab && matchesSearch;
    });
  };
  
  const filteredIntegrations = getFilteredIntegrations();
  
  // Get integration status
  const getIntegrationStatus = (id: string): CmsIntegration['status'] => {
    return integrationStatuses[id] || 'not-installed';
  };
  
  // Handle integration installation
  const handleInstall = (integration: CmsIntegration) => {
    toast({
      title: `Installing ${integration.name} integration`,
      description: "This would connect to the CMS platform in a real implementation."
    });
    
    // Simulate installation process
    setTimeout(() => {
      setIntegrationStatuses(prev => ({
        ...prev,
        [integration.id]: 'installed'
      }));
      
      toast({
        title: `${integration.name} integration installed`,
        description: "Follow the configuration steps to complete setup.",
        variant: "success"
      });
    }, 1500);
  };
  
  // Handle integration configuration
  const handleConfigure = (integration: CmsIntegration) => {
    toast({
      title: `Configuring ${integration.name} integration`,
      description: "This would open the configuration wizard in a real implementation."
    });
    
    // Simulate configuration process
    setTimeout(() => {
      setIntegrationStatuses(prev => ({
        ...prev,
        [integration.id]: 'configured'
      }));
      
      toast({
        title: `${integration.name} integration configured`,
        description: "Your website is now optimized for AI search engines.",
        variant: "success"
      });
    }, 1500);
  };
  
  // Render status badge for integration
  const renderStatusBadge = (status: CmsIntegration['status']) => {
    switch (status) {
      case 'not-installed':
        return <Badge variant="outline" className="bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300">Not Installed</Badge>;
      case 'installed':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">Installed</Badge>;
      case 'configured':
        return <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">Configured</Badge>;
      default:
        return null;
    }
  };
  
  // Render action button based on integration status
  const renderActionButton = (integration: CmsIntegration) => {
    const status = getIntegrationStatus(integration.id);
    
    switch (status) {
      case 'not-installed':
        return (
          <Button onClick={() => handleInstall(integration)}>
            <Download className="mr-2 h-4 w-4" />
            Install
          </Button>
        );
      case 'installed':
        return (
          <Button onClick={() => handleConfigure(integration)} variant="outline">
            <Server className="mr-2 h-4 w-4" />
            Configure
          </Button>
        );
      case 'configured':
        return (
          <Button variant="outline">
            <RotateCw className="mr-2 h-4 w-4" />
            Update
          </Button>
        );
      default:
        return null;
    }
  };
  
  // Auto detect CMS for a website
  const handleAutoDetect = (websiteId: number) => {
    toast({
      title: "Detecting CMS type",
      description: "Scanning website for CMS signatures..."
    });
    
    // Simulate detection process
    setTimeout(() => {
      setWebsites(websites.map(website => 
        website.id === websiteId 
          ? { ...website, cms: 'wordpress' } 
          : website
      ));
      
      toast({
        title: "CMS detected: WordPress",
        description: "You can now install the WordPress integration.",
        variant: "success"
      });
    }, 2000);
  };
  
  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <h2 className="text-3xl font-bold">CMS Integrations</h2>
          
          <div>
            <Input
              type="search"
              placeholder="Search integrations..."
              className="w-[250px]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        
        <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="popular">Popular</TabsTrigger>
            <TabsTrigger value="ecommerce">E-commerce</TabsTrigger>
            <TabsTrigger value="headless">Headless</TabsTrigger>
            <TabsTrigger value="custom">Custom</TabsTrigger>
          </TabsList>
          
          <TabsContent value={activeTab} className="space-y-4 mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredIntegrations.map((integration) => {
                const status = getIntegrationStatus(integration.id);
                
                return (
                  <Card key={integration.id} className="overflow-hidden">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          <div className="p-2 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                            <integration.icon />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{integration.name}</CardTitle>
                            {renderStatusBadge(status)}
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                        {integration.description}
                      </p>
                      
                      <div className="space-y-3">
                        <div>
                          <h4 className="text-sm font-medium mb-1">Key Features</h4>
                          <ul className="text-sm text-gray-500 dark:text-gray-400 list-disc pl-4 space-y-1">
                            {integration.features.slice(0, 3).map((feature, index) => (
                              <li key={index}>{feature}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </CardContent>
                    
                    <CardFooter className="flex justify-between border-t pt-4">
                      <Button variant="link" size="sm">
                        Documentation
                      </Button>
                      
                      {renderActionButton(integration)}
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
            
            {filteredIntegrations.length === 0 && (
              <div className="text-center py-10">
                <MessageSquareWarning className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-xl font-semibold mb-2">No integrations found</h3>
                <p className="text-gray-500">Try adjusting your search or check back later for more integrations</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
        
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Your Websites</CardTitle>
            <CardDescription>Connect your websites with the appropriate CMS integration</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {websites.map((website) => (
                <div key={website.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <Globe className="h-5 w-5 text-gray-500" />
                    <div>
                      <h3 className="font-medium">{website.name}</h3>
                      <p className="text-sm text-gray-500">{website.url}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {website.cms ? (
                      <>
                        <Badge variant="outline" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                          {website.cms.charAt(0).toUpperCase() + website.cms.slice(1)}
                        </Badge>
                        
                        {getIntegrationStatus(website.cms) === 'configured' ? (
                          <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Connected
                          </Badge>
                        ) : (
                          <Button size="sm" variant="outline" onClick={() => handleConfigure(CMS_INTEGRATIONS.find(i => i.id === website.cms)!)}>
                            Connect
                          </Button>
                        )}
                      </>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => handleAutoDetect(website.id)}>
                        Auto-detect CMS
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}