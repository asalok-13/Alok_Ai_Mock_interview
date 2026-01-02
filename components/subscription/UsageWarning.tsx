import { AlertTriangle, Clock } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { PlanType } from "@/hooks/useSubscription";

interface UsageWarningProps {
  remainingMinutes: number;
  currentPlan: PlanType;
  isNearLimit: boolean;
  isAtLimit: boolean;
}

export function UsageWarning({
  remainingMinutes,
  currentPlan,
  isNearLimit,
  isAtLimit,
}: UsageWarningProps) {
  const navigate = useNavigate();

  if (!isNearLimit && !isAtLimit) return null;

  return (
    <Alert variant={isAtLimit ? "destructive" : "default"} className="mb-4">
      {isAtLimit ? (
        <AlertTriangle className="h-4 w-4" />
      ) : (
        <Clock className="h-4 w-4" />
      )}
      <AlertTitle>
        {isAtLimit ? "Daily Limit Reached" : "Running Low on Time"}
      </AlertTitle>
      <AlertDescription className="flex items-center justify-between">
        <span>
          {isAtLimit
            ? `You've used all your daily interview time on the ${currentPlan} plan.`
            : `Only ${remainingMinutes} minutes remaining today.`}
        </span>
        {currentPlan !== "premium" && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/pricing")}
          >
            Upgrade Plan
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}
