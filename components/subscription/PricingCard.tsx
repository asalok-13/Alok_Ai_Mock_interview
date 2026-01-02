import { Check, Crown, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface PricingCardProps {
  name: string;
  price: number;
  description: string;
  features: string[];
  planType: "free" | "basic" | "standard" | "premium";
  isCurrentPlan: boolean;
  isPopular?: boolean;
  onSelect: () => void;
  loading?: boolean;
}

const planIcons = {
  free: Zap,
  basic: Sparkles,
  standard: Crown,
  premium: Crown,
};

export function PricingCard({
  name,
  price,
  description,
  features,
  planType,
  isCurrentPlan,
  isPopular,
  onSelect,
  loading,
}: PricingCardProps) {
  const Icon = planIcons[planType];

  return (
    <Card
      className={cn(
        "relative flex flex-col transition-all duration-300 hover:shadow-xl",
        isPopular && "border-primary shadow-lg scale-105",
        isCurrentPlan && "border-green-500 bg-green-500/5"
      )}
    >
      {isPopular && (
        <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary">
          Most Popular
        </Badge>
      )}
      {isCurrentPlan && (
        <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-green-500">
          Current Plan
        </Badge>
      )}

      <CardHeader className="text-center pb-4">
        <div className="mx-auto mb-4 p-3 rounded-full bg-primary/10 w-fit">
          <Icon className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="text-xl">{name}</CardTitle>
        <CardDescription>{description}</CardDescription>
        <div className="mt-4">
          <span className="text-4xl font-bold">₹{price}</span>
          {price > 0 && <span className="text-muted-foreground"> one-time</span>}
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col">
        <ul className="space-y-3 mb-6 flex-1">
          {features.map((feature, index) => (
            <li key={index} className="flex items-start gap-2">
              <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
              <span className="text-sm">{feature}</span>
            </li>
          ))}
        </ul>

        <Button
          className="w-full"
          variant={isCurrentPlan ? "outline" : isPopular ? "default" : "secondary"}
          disabled={isCurrentPlan || loading}
          onClick={onSelect}
        >
          {loading ? "Processing..." : isCurrentPlan ? "Current Plan" : price === 0 ? "Get Started" : "Upgrade Now"}
        </Button>
      </CardContent>
    </Card>
  );
}
