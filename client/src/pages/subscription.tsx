import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { loadStripe } from "@stripe/stripe-js";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Loader2 } from "lucide-react";
import { SubscriptionPlan } from "@shared/schema";

// Initialize Stripe
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

export default function SubscriptionPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState<number | null>(null);

  // Fetch subscription plans
  const { 
    data: plans, 
    isLoading: plansLoading, 
    error: plansError 
  } = useQuery<SubscriptionPlan[]>({
    queryKey: ["/api/subscription-plans"],
  });

  // Handle subscription creation
  const createSubscriptionMutation = useMutation({
    mutationFn: async (planId: number) => {
      const response = await apiRequest("POST", "/api/get-or-create-subscription", { planId });
      return response.json();
    },
    onSuccess: async (data) => {
      if (data.clientSecret) {
        const stripe = await stripePromise;
        if (stripe) {
          // Redirect to checkout using the Stripe checkout session
          const { error } = await stripe.redirectToCheckout({
            sessionId: data.clientSecret,
          });
          
          if (error) {
            toast({
              title: "Error",
              description: error.message,
              variant: "destructive",
            });
          }
        }
      } else {
        toast({
          title: "Success",
          description: "Your subscription is active",
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Format price for display
  const formatPrice = (price: string | number) => {
    const numericPrice = typeof price === 'string' ? parseFloat(price) : price;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(numericPrice / 100);
  };

  // Handle subscription button click
  const handleSubscribe = (planId: number) => {
    setSelectedPlan(planId);
    createSubscriptionMutation.mutate(planId);
  };

  // Get current plan
  const currentPlan = plans?.find(plan => plan.id === user?.subscriptionPlanId);

  // Determine if user has a subscription
  const hasSubscription = user?.subscriptionStatus === "active";

  // Render loading state
  if (plansLoading) {
    return (
      <div className="container mx-auto px-4 py-12 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Render error state
  if (plansError) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600">Error Loading Plans</h2>
          <p className="mt-2 text-gray-600">Please try again later</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            Choose Your Plan
          </h1>
          <p className="text-xl text-gray-600">
            Select the best subscription plan for your optimization needs
          </p>
        </div>

        {hasSubscription && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-8">
            <div className="flex items-center gap-2">
              <Check className="h-5 w-5 text-green-500" />
              <p className="text-green-700">
                You are currently subscribed to the <span className="font-semibold">{currentPlan?.name}</span> plan.
              </p>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6">
          {plans?.map((plan) => (
            <Card 
              key={plan.id} 
              className={`border ${user?.subscriptionPlanId === plan.id ? 'border-primary' : 'border-border'}`}
            >
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{plan.name}</CardTitle>
                    <CardDescription>{plan.description}</CardDescription>
                  </div>
                  {user?.subscriptionPlanId === plan.id && (
                    <Badge variant="outline" className="bg-primary/10 text-primary border-primary">
                      Current
                    </Badge>
                  )}
                </div>
                <div className="mt-2">
                  <span className="text-3xl font-bold">{formatPrice(plan.price)}</span>
                  <span className="text-gray-500 ml-1">/month</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>{plan.monitors} website monitors</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>{plan.trackedPrompts} tracked prompts</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>{plan.aiModels} AI models</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>{plan.refreshFrequency} refresh frequency</span>
                  </li>
                  {plan.aiOverviews && (
                    <li className="flex items-start">
                      <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                      <span>AI overviews</span>
                    </li>
                  )}
                </ul>
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full" 
                  variant={user?.subscriptionPlanId === plan.id ? "outline" : "default"}
                  disabled={
                    createSubscriptionMutation.isPending && selectedPlan === plan.id ||
                    user?.subscriptionPlanId === plan.id
                  }
                  onClick={() => handleSubscribe(plan.id)}
                >
                  {createSubscriptionMutation.isPending && selectedPlan === plan.id ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : user?.subscriptionPlanId === plan.id ? (
                    "Current Plan"
                  ) : (
                    "Subscribe"
                  )}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        <div className="mt-12 bg-gray-50 p-6 rounded-lg">
          <h3 className="text-xl font-semibold mb-4">Enterprise Solutions</h3>
          <p className="text-gray-700">
            Need a custom plan for your organization? Contact our sales team for a tailored solution that meets your specific requirements.
          </p>
          <Button variant="outline" className="mt-4">
            Contact Sales
          </Button>
        </div>
      </div>
    </div>
  );
}