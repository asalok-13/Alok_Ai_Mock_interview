import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { InterviewDetails } from "@/components/interview/InterviewDetails";
import { Calendar, Clock, Trophy, ChevronRight, FileText } from "lucide-react";

const roleNames: Record<string, string> = {
  excel: "Excel",
  python: "Python",
  "machine-learning": "Machine Learning",
  mysql: "MySQL",
  sql: "SQL",
  "power-bi": "Power BI",
  "data-science": "Data Science",
  "ml-engineering": "ML Engineering",
};

interface Interview {
  id: string;
  role_type: string;
  score: number | null;
  duration_minutes: number | null;
  completed_at: string | null;
  created_at: string;
  transcript: any;
  feedback: any;
  difficulty_breakdown: any;
}

export function InterviewHistory() {
  const { user } = useAuth();
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchInterviews = async () => {
      const { data, error } = await supabase
        .from("interviews")
        .select("*")
        .eq("user_id", user.id)
        .order("completed_at", { ascending: false })
        .limit(20);

      if (!error && data) {
        setInterviews(data as Interview[]);
      }
      setLoading(false);
    };

    fetchInterviews();
  }, [user]);

  const formatDate = (date: string | null) => {
    if (!date) return "In progress";
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getScoreColor = (score: number | null) => {
    if (!score) return "bg-muted text-muted-foreground";
    if (score >= 90) return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    if (score >= 75) return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    if (score >= 60) return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    return "bg-rose-500/10 text-rose-400 border-rose-500/20";
  };

  if (loading) {
    return (
      <Card variant="glass" className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="h-5 w-5 text-primary" />
          <h3 className="font-semibold">Interview History</h3>
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      </Card>
    );
  }

  if (interviews.length === 0) {
    return (
      <Card variant="glass" className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="h-5 w-5 text-primary" />
          <h3 className="font-semibold">Interview History</h3>
        </div>
        <div className="text-center py-8 text-muted-foreground">
          <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No interviews completed yet</p>
          <p className="text-sm">Start your first interview to see your history here</p>
        </div>
      </Card>
    );
  }

  return (
    <Card variant="glass" className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          <h3 className="font-semibold">Interview History</h3>
        </div>
        <Badge variant="outline">{interviews.length} sessions</Badge>
      </div>

      <ScrollArea className="h-[400px] pr-4">
        <div className="space-y-3">
          {interviews.map((interview) => (
            <Card
              key={interview.id}
              className="p-4 hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium">
                      {roleNames[interview.role_type] || interview.role_type}
                    </h4>
                    <Badge
                      variant="outline"
                      className={getScoreColor(interview.score)}
                    >
                      {interview.score ? `${interview.score}/100` : "N/A"}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(interview.completed_at)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {interview.duration_minutes || 0} min
                    </span>
                  </div>
                </div>
                <InterviewDetails interview={interview} roleNames={roleNames} />
              </div>
            </Card>
          ))}
        </div>
      </ScrollArea>
    </Card>
  );
}
