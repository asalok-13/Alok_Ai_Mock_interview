import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PricingCard } from "@/components/subscription/PricingCard";
import { useSubscription, PlanType } from "@/hooks/useSubscription";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

declare global {
  interface Window {
    Razorpay: any;
  }
}

const PLANS = [
  {
    name: "Free Trial",
    planType: "free" as PlanType,
    price: 0,
    description: "Try before you buy",
    features: [
      "15 minutes daily interview access",
      "1 session per day",
      "Preview study materials",
      "Basic AI responses",
    ],
  },
  {
    name: "Basic Plan",
    planType: "basic" as PlanType,
    price: 100,
    description: "For casual practice",
    features: [
      "3 hours daily interview access",
      "Up to 10 sessions per day",
      "Basic study materials (PDF + notes)",
      "Limited AI feedback",
      "Access to selected courses",
    ],
  },
  {
    name: "Standard Plan",
    planType: "standard" as PlanType,
    price: 200,
    description: "Most popular choice",
    isPopular: true,
    features: [
      "6 hours daily interview access",
      "Up to 20 sessions per day",
      "Full study materials (PDF, videos, quizzes)",
      "Detailed AI feedback + scoring",
      "Access to all courses",
    ],
  },
  {
    name: "Premium Plan",
    planType: "premium" as PlanType,
    price: 300,
    description: "For serious preparation",
    features: [
      "Unlimited mock interviews",
      "Unlimited sessions",
      "Full study materials + question bank",
      "Advanced AI feedback (strengths, weaknesses, tips)",
      "Priority access to new features",
    ],
  },
];

export default function Pricing() {
  const { user } = useAuth();
  const { currentPlan, refetch } = useSubscription();
  const navigate = useNavigate();
  const [loadingPlan, setLoadingPlan] = useState<PlanType | null>(null);

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleSelectPlan = async (planType: PlanType) => {
    if (!user) {
      toast.error("Please login to upgrade");
      navigate("/auth");
      return;
    }

    if (planType === "free" || planType === currentPlan) {
      return;
    }

    setLoadingPlan(planType);

    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error("Failed to load payment gateway");
      }

      // Create order
      const { data: orderData, error: orderError } = await supabase.functions.invoke(
        "create-razorpay-order",
        {
          body: { plan_type: planType },
        }
      );

      if (orderError) throw orderError;

      const options = {
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Alok's AI Dashboard",
        description: `${planType.charAt(0).toUpperCase() + planType.slice(1)} Plan`,
        order_id: orderData.order_id,
        handler: async function (response: any) {
          try {
            const { data, error } = await supabase.functions.invoke(
              "verify-razorpay-payment",
              {
                body: {
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  plan_type: planType,
                },
              }
            );

            if (error) throw error;

            toast.success(`Successfully upgraded to ${planType} plan!`);
            refetch();
            navigate("/dashboard");
          } catch (error: any) {
            console.error("Payment verification failed:", error);
            toast.error("Payment verification failed. Please contact support.");
          }
        },
        prefill: {
          email: user.email,
        },
        theme: {
          color: "#6366f1",
        },
        modal: {
          ondismiss: () => {
            setLoadingPlan(null);
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error: any) {
      console.error("Payment error:", error);
      toast.error(error.message || "Failed to initiate payment");
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="container mx-auto py-8 px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Unlock your full potential with our flexible pricing plans. All plans include access to AI-powered mock interviews.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {PLANS.map((plan) => (
            <PricingCard
              key={plan.planType}
              name={plan.name}
              price={plan.price}
              description={plan.description}
              features={plan.features}
              planType={plan.planType}
              isCurrentPlan={currentPlan === plan.planType}
              isPopular={plan.isPopular}
              onSelect={() => handleSelectPlan(plan.planType)}
              loading={loadingPlan === plan.planType}
            />
          ))}
        </div>

        <div className="mt-12 text-center text-sm text-muted-foreground">
          <p>All payments are secure and processed by Razorpay.</p>
          <p className="mt-1">Prices are one-time payments. No recurring charges.</p>
        </div>
      </div>
    </DashboardLayout>
  );
}
