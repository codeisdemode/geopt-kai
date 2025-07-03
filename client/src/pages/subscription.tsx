import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { CheckCircle, Crown, Zap, Star, AlertTriangle } from "lucide-react";
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const CheckoutForm = ({ planId, onSuccess }: { planId: number; onSuccess: () => void }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.origin + "/subscription?success=true",
      },
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Payment Successful",
        description: "Your subscription is now active!",
      });
      onSuccess();
    }

    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <Button type="submit" disabled={!stripe || isLoading} className="w-full">
        {isLoading ? "Processing..." : "Subscribe Now"}
      </Button>
    </form>
  );
};

export default function Subscription() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedPlan, setSelectedPlan] = useState<number | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);

  const { data: user } = useQuery({
    queryKey: ["/api/user"],
  });

  const { data: plans = [] } = useQuery({
    queryKey: ["/api/subscription-plans"],
  });

  const createSubscriptionMutation = useMutation({
    mutationFn: async (planId: number) => {
      const response = await apiRequest("POST", "/api/create-subscription", { planId });
      return response.json();
    },
    onSuccess: (data) => {
      setClientSecret(data.clientSecret);
      toast({
        title: "Subscription Created",
        description: "Complete your payment to activate your subscription.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create subscription",
        variant: "destructive",
      });
    },
  });

  const cancelSubscriptionMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/cancel-subscription");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({
        title: "Subscription Cancelled",
        description: "Your subscription will end at the current billing period.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to cancel subscription",
        variant: "destructive",
      });
    },
  });

  const handleSelectPlan = (planId: number) => {
    setSelectedPlan(planId);
    createSubscriptionMutation.mutate(planId);
  };

  const handleCancelSubscription = () => {
    if (confirm("Are you sure you want to cancel your subscription?")) {
      cancelSubscriptionMutation.mutate();
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" />Active</Badge>;
      case 'cancelled':
        return <Badge variant="destructive"><AlertTriangle className="w-3 h-3 mr-1" />Cancelled</Badge>;
      case 'past_due':
        return <Badge variant="destructive"><AlertTriangle className="w-3 h-3 mr-1" />Past Due</Badge>;
      default:
        return <Badge variant="secondary">Inactive</Badge>;
    }
  };

  const getPlanIcon = (planName: string) => {
    switch (planName.toLowerCase()) {
      case 'solo':
        return <Star className="w-5 h-5" />;
      case 'startup':
        return <Zap className="w-5 h-5" />;
      case 'business':
        return <Crown className="w-5 h-5" />;
      default:
        return <Star className="w-5 h-5" />;
    }
  };

  if (clientSecret && selectedPlan) {
    const selectedPlanData = plans.find((p: any) => p.id === selectedPlan);
    
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              {selectedPlanData && getPlanIcon(selectedPlanData.name)}
              <span className="ml-2">Complete Your {selectedPlanData?.name} Subscription</span>
            </CardTitle>
            <CardDescription>
              ${selectedPlanData?.price}/month - {selectedPlanData?.description}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <CheckoutForm 
                planId={selectedPlan} 
                onSuccess={() => {
                  setClientSecret(null);
                  setSelectedPlan(null);
                  queryClient.invalidateQueries({ queryKey: ["/api/user"] });
                }} 
              />
            </Elements>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Subscription Management</h1>
        <p className="text-slate-600 dark:text-slate-400">
          Manage your Geopt subscription and billing settings
        </p>
      </div>

      {/* Current Subscription Status */}
      {user && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Current Subscription</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <span className="font-medium">
                    {user.subscriptionPlanId ? 
                      plans.find((p: any) => p.id === user.subscriptionPlanId)?.name || "Unknown Plan" 
                      : "No Active Subscription"
                    }
                  </span>
                  {getStatusBadge(user.subscriptionStatus || "inactive")}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {user.subscriptionPlanId ? 
                    `$${plans.find((p: any) => p.id === user.subscriptionPlanId)?.price || 0}/month`
                    : "Start a subscription to unlock all features"
                  }
                </p>
              </div>
              {user.subscriptionStatus === 'active' && (
                <Button 
                  variant="outline" 
                  onClick={handleCancelSubscription}
                  disabled={cancelSubscriptionMutation.isPending}
                >
                  {cancelSubscriptionMutation.isPending ? "Cancelling..." : "Cancel Subscription"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <Separator className="my-8" />

      {/* Available Plans */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Available Plans</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan: any) => {
            const isCurrentPlan = user?.subscriptionPlanId === plan.id;
            const planFeatures = {
              solo: [
                "2 website monitors",
                "50 tracked prompts",
                "Basic AI simulations",
                "Weekly reports",
                "Email support"
              ],
              startup: [
                "5 website monitors", 
                "150 tracked prompts",
                "Advanced AI simulations",
                "Daily reports", 
                "Priority support",
                "GEO analysis tools"
              ],
              business: [
                "15 website monitors",
                "350 tracked prompts", 
                "o3 advanced reasoning",
                "Real-time alerts",
                "Dedicated support",
                "Custom integrations"
              ]
            };

            const features = planFeatures[plan.name.toLowerCase() as keyof typeof planFeatures] || [];

            return (
              <Card key={plan.id} className={`relative ${plan.name.toLowerCase() === 'startup' ? 'ring-2 ring-blue-500' : ''}`}>
                {plan.name.toLowerCase() === 'startup' && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-blue-500">
                    Most Popular
                  </Badge>
                )}
                <CardHeader>
                  <CardTitle className="flex items-center">
                    {getPlanIcon(plan.name)}
                    <span className="ml-2">{plan.name}</span>
                    {isCurrentPlan && (
                      <Badge variant="secondary" className="ml-2">Current</Badge>
                    )}
                  </CardTitle>
                  <div className="text-3xl font-bold text-blue-600">
                    ${plan.price}
                    <span className="text-lg text-slate-500">/month</span>
                  </div>
                  <CardDescription>{plan.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2">
                    {features.map((feature, index) => (
                      <li key={index} className="flex items-center text-sm">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button 
                    className={`w-full ${plan.name.toLowerCase() === 'startup' ? 'bg-blue-600 hover:bg-blue-700' : ''}`}
                    variant={isCurrentPlan ? "secondary" : plan.name.toLowerCase() === 'startup' ? "default" : "outline"}
                    onClick={() => handleSelectPlan(plan.id)}
                    disabled={isCurrentPlan || createSubscriptionMutation.isPending}
                  >
                    {isCurrentPlan ? "Current Plan" : 
                     createSubscriptionMutation.isPending ? "Setting up..." : 
                     "Select Plan"}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}