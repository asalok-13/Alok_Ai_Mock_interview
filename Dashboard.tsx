import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { RoleCard } from "@/components/dashboard/RoleCard";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Leaderboard } from "@/components/dashboard/Leaderboard";
import { Achievements } from "@/components/dashboard/Achievements";
import { InterviewHistory } from "@/components/dashboard/InterviewHistory";
import { LearningProgress } from "@/components/dashboard/LearningProgress";
import { SubscriptionBadge } from "@/components/subscription/SubscriptionBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import {
  Table2,
  Code2,
  Brain,
  Database,
  BarChart3,
  Cpu,
  LineChart,
  Sparkles,
  Mic,
  Clock,
  Trophy,
  Target,
  Calendar,
  ArrowRight,
} from "lucide-react";

const roles = [
  { id: "excel", title: "Excel", description: "Master spreadsheets, formulas, pivot tables, and data analysis", icon: Table2, gradient: "primary" as const },
  { id: "python", title: "Python", description: "Programming fundamentals, data structures, and algorithms", icon: Code2, gradient: "secondary" as const },
  { id: "machine-learning", title: "Machine Learning", description: "ML algorithms, model training, and evaluation metrics", icon: Brain, gradient: "accent" as const },
  { id: "mysql", title: "MySQL", description: "Database design, queries, optimization, and administration", icon: Database, gradient: "blue" as const },
  { id: "sql", title: "SQL", description: "Advanced SQL queries, joins, subqueries, and window functions", icon: Database, gradient: "orange" as const },
  { id: "power-bi", title: "Power BI", description: "Data visualization, DAX formulas, and dashboard creation", icon: BarChart3, gradient: "primary" as const },
  { id: "data-science", title: "Data Science", description: "Statistical analysis, data wrangling, and insights extraction", icon: LineChart, gradient: "secondary" as const },
  { id: "ml-engineering", title: "ML Engineering", description: "MLOps, model deployment, and production systems", icon: Cpu, gradient: "accent" as const },
];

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
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);

  const userName = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "User";

  useEffect(() => {
    if (user) {
      fetchInterviews();
    }
  }, [user]);

  const fetchInterviews = async () => {
    try {
      const { data, error } = await supabase
        .from("interviews")
        .select("*")
        .eq("user_id", user?.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setInterviews(data || []);
    } catch (error) {
      console.error("Error fetching interviews:", error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate stats
  const totalInterviews = interviews.length;
  const totalMinutes = interviews.reduce((acc, i) => acc + (i.duration_minutes || 0), 0);
  const totalHours = Math.floor(totalMinutes / 60);
  const scoresWithValues = interviews.filter(i => i.score !== null).map(i => i.score!);
  const bestScore = scoresWithValues.length > 0 ? Math.max(...scoresWithValues) : null;
  const avgScore = scoresWithValues.length > 0 
    ? Math.round(scoresWithValues.reduce((a, b) => a + b, 0) / scoresWithValues.length)
    : null;

  const recentInterviews = interviews.slice(0, 5);

  return (
    <DashboardLayout>
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-5 w-5 text-primary animate-pulse-glow" />
            <span className="text-sm font-medium text-primary">AI-Powered Practice</span>
          </div>
          <h1 className="text-4xl font-bold font-display mb-2">
            Welcome to <span className="gradient-text">Alok's AI Dashboard</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            Hello {userName}! Master your technical interviews with AI-powered mock sessions
          </p>
        </div>

        {/* Subscription Status */}
        <div className="mb-8">
          <SubscriptionBadge />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatsCard
            title="Total Interviews"
            value={totalInterviews}
            change={totalInterviews === 0 ? "Start your first interview!" : `${totalInterviews} completed`}
            changeType="neutral"
            icon={Mic}
          />
          <StatsCard
            title="Practice Time"
            value={totalHours > 0 ? `${totalHours}h ${totalMinutes % 60}m` : `${totalMinutes}m`}
            change={totalMinutes === 0 ? "Begin practicing" : "Total practice time"}
            changeType="neutral"
            icon={Clock}
          />
          <StatsCard
            title="Best Score"
            value={bestScore !== null ? bestScore : "--"}
            change={bestScore !== null ? "Your highest score" : "No scores yet"}
            changeType={bestScore !== null && bestScore >= 80 ? "positive" : "neutral"}
            icon={Trophy}
          />
          <StatsCard
            title="Avg. Score"
            value={avgScore !== null ? avgScore : "--"}
            change={avgScore !== null ? "Average performance" : "Complete interviews to track"}
            changeType={avgScore !== null && avgScore >= 70 ? "positive" : "neutral"}
            icon={Target}
          />
        </div>

        {/* Quick Start Section - All 8 Roles */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold font-display">Choose Your Role</h2>
              <p className="text-muted-foreground">Select a technical area to begin your mock interview</p>
            </div>
            <Button variant="gradient" size="lg" onClick={() => navigate("/interview")}>
              <Mic className="mr-2 h-5 w-5" />
              Quick Start
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {roles.map((role) => (
              <RoleCard
                key={role.id}
                title={role.title}
                description={role.description}
                icon={role.icon}
                gradient={role.gradient}
                onClick={() => navigate(`/interview?role=${role.id}`)}
              />
            ))}
          </div>
        </div>

        {/* Achievements */}
        <div className="mb-8">
          <Achievements interviews={interviews} />
        </div>

        {/* Learning Progress, Interview History and Leaderboard */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <LearningProgress />
          <InterviewHistory />
          <Leaderboard />
        </div>

        {/* Recent Activity Quick View */}
        <Card variant="glass" className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold font-display">Quick Stats</h3>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-8 w-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
            </div>
          ) : recentInterviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <Mic className="h-8 w-8 text-muted-foreground" />
              </div>
              <h4 className="text-lg font-semibold mb-2">No interviews yet</h4>
              <p className="text-muted-foreground mb-4 max-w-md">
                Start your first mock interview to see your activity and track your progress here.
              </p>
              <Button variant="gradient" onClick={() => navigate("/interview")}>
                Start Your First Interview
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recentInterviews.slice(0, 3).map((interview) => (
                <div
                  key={interview.id}
                  className="flex items-center justify-between p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full gradient-primary flex items-center justify-center">
                      <Mic className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <div>
                      <p className="font-semibold">{roleNames[interview.role_type] || interview.role_type}</p>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(interview.completed_at || interview.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    {interview.score !== null ? (
                      <div className={`text-2xl font-bold ${
                        interview.score >= 80 ? "text-emerald-400" : 
                        interview.score >= 60 ? "text-amber-400" : "text-red-400"
                      }`}>
                        {interview.score}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">--</span>
                    )}
                    <p className="text-xs text-muted-foreground">Score</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}