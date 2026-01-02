import { Crown, Sparkles, Zap, Clock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useNavigate } from "react-router-dom";
import { useSubscription, PlanType } from "@/hooks/useSubscription";
import { cn } from "@/lib/utils";

const planConfig: Record<PlanType, { name: string; icon: typeof Crown; color: string; bgColor: string }> = {
  free: { name: "Free Trial", icon: Zap, color: "text-muted-foreground", bgColor: "bg-muted" },
  basic: { name: "Basic", icon: Sparkles, color: "text-blue-500", bgColor: "bg-blue-500/10" },
  standard: { name: "Standard", icon: Crown, color: "text-amber-500", bgColor: "bg-amber-500/10" },
  premium: { name: "Premium", icon: Crown, color: "text-purple-500", bgColor: "bg-purple-500/10" },
};

export function SubscriptionBadge() {
  const navigate = useNavigate();
  const { currentPlan, limits, remainingMinutes, remainingSessions, loading } = useSubscription();

  if (loading) {
    return (
      <Card variant="glass" className="p-4 animate-pulse">
        <div className="h-20 bg-muted rounded-lg" />
      </Card>
    );
  }

  const config = planConfig[currentPlan];
  const Icon = config.icon;
  
  const usedMinutes = limits.dailyMinutes - remainingMinutes;
  const progressPercent = limits.dailyMinutes === Infinity 
    ? 0 
    : Math.min(100, (usedMinutes / limits.dailyMinutes) * 100);

  const formatTime = (minutes: number) => {
    if (minutes === Infinity) return "Unlimited";
    if (minutes >= 60) {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
    }
    return `${minutes}m`;
  };

  return (
    <Card variant="glass" className="p-4">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={cn("p-2 rounded-lg", config.bgColor)}>
            <Icon className={cn("h-5 w-5", config.color)} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold">{config.name}</h3>
              <Badge variant="outline" className={cn("text-xs", config.color)}>
                {currentPlan === "premium" ? "All Access" : "Active"}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">Your current plan</p>
          </div>
        </div>
        
        {currentPlan !== "premium" && (
          <Button variant="outline" size="sm" onClick={() => navigate("/pricing")}>
            Upgrade
          </Button>
        )}
      </div>

      {currentPlan !== "premium" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>Daily Interview Time</span>
            </div>
            <span className="font-medium">
              {formatTime(remainingMinutes)} remaining
            </span>
          </div>
          
          <Progress 
            value={progressPercent} 
            className="h-2"
          />
          
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{formatTime(usedMinutes)} used</span>
            <span>{formatTime(limits.dailyMinutes)} daily limit</span>
          </div>
        </div>
      )}

      {currentPlan === "premium" && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Sparkles className="h-4 w-4 text-purple-500" />
          <span>Unlimited interviews • Full access to all features</span>
        </div>
      )}
    </Card>
  );
}
