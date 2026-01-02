import { Card } from "@/components/ui/card";
import { 
  Award, 
  Star, 
  Zap, 
  Target, 
  Flame, 
  Crown,
  Rocket,
  Shield,
  Sparkles,
  Medal
} from "lucide-react";

interface Interview {
  id: string;
  role_type: string;
  score: number | null;
  duration_minutes: number | null;
  completed_at: string | null;
  created_at: string;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  unlocked: boolean;
  progress?: number;
  maxProgress?: number;
  gradient: string;
}

interface AchievementsProps {
  interviews: Interview[];
}

export function Achievements({ interviews }: AchievementsProps) {
  const completedInterviews = interviews.length;
  const scoresWithValues = interviews.filter(i => i.score !== null).map(i => i.score!);
  const bestScore = scoresWithValues.length > 0 ? Math.max(...scoresWithValues) : 0;
  const perfectScores = scoresWithValues.filter(s => s === 100).length;
  const highScores = scoresWithValues.filter(s => s >= 90).length;
  const uniqueRoles = new Set(interviews.map(i => i.role_type)).size;
  const totalMinutes = interviews.reduce((acc, i) => acc + (i.duration_minutes || 0), 0);

  const achievements: Achievement[] = [
    {
      id: "first-interview",
      title: "First Steps",
      description: "Complete your first interview",
      icon: Rocket,
      unlocked: completedInterviews >= 1,
      progress: Math.min(completedInterviews, 1),
      maxProgress: 1,
      gradient: "from-blue-500 to-cyan-500",
    },
    {
      id: "five-interviews",
      title: "Getting Started",
      description: "Complete 5 interviews",
      icon: Star,
      unlocked: completedInterviews >= 5,
      progress: Math.min(completedInterviews, 5),
      maxProgress: 5,
      gradient: "from-purple-500 to-pink-500",
    },
    {
      id: "ten-interviews",
      title: "Dedicated Learner",
      description: "Complete 10 interviews",
      icon: Medal,
      unlocked: completedInterviews >= 10,
      progress: Math.min(completedInterviews, 10),
      maxProgress: 10,
      gradient: "from-amber-500 to-orange-500",
    },
    {
      id: "twenty-interviews",
      title: "Interview Master",
      description: "Complete 20 interviews",
      icon: Crown,
      unlocked: completedInterviews >= 20,
      progress: Math.min(completedInterviews, 20),
      maxProgress: 20,
      gradient: "from-yellow-400 to-amber-500",
    },
    {
      id: "high-scorer",
      title: "High Achiever",
      description: "Score 90+ on any interview",
      icon: Target,
      unlocked: bestScore >= 90,
      gradient: "from-emerald-500 to-green-500",
    },
    {
      id: "perfect-score",
      title: "Perfectionist",
      description: "Achieve a perfect 100 score",
      icon: Sparkles,
      unlocked: perfectScores >= 1,
      gradient: "from-pink-500 to-rose-500",
    },
    {
      id: "triple-high",
      title: "Consistency King",
      description: "Score 90+ on 3 different interviews",
      icon: Flame,
      unlocked: highScores >= 3,
      progress: Math.min(highScores, 3),
      maxProgress: 3,
      gradient: "from-red-500 to-orange-500",
    },
    {
      id: "role-explorer",
      title: "Role Explorer",
      description: "Try 4 different interview roles",
      icon: Zap,
      unlocked: uniqueRoles >= 4,
      progress: Math.min(uniqueRoles, 4),
      maxProgress: 4,
      gradient: "from-violet-500 to-purple-500",
    },
    {
      id: "all-rounder",
      title: "All-Rounder",
      description: "Complete interviews in all 8 roles",
      icon: Shield,
      unlocked: uniqueRoles >= 8,
      progress: uniqueRoles,
      maxProgress: 8,
      gradient: "from-indigo-500 to-blue-500",
    },
    {
      id: "marathon",
      title: "Marathon Runner",
      description: "Spend 60+ minutes practicing",
      icon: Award,
      unlocked: totalMinutes >= 60,
      progress: Math.min(totalMinutes, 60),
      maxProgress: 60,
      gradient: "from-teal-500 to-cyan-500",
    },
  ];

  const unlockedCount = achievements.filter(a => a.unlocked).length;

  return (
    <Card variant="glass" className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-primary" />
          <h3 className="text-xl font-bold font-display">Achievements</h3>
        </div>
        <span className="text-sm text-muted-foreground">
          {unlockedCount}/{achievements.length} Unlocked
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {achievements.map((achievement) => {
          const Icon = achievement.icon;
          return (
            <div
              key={achievement.id}
              className={`relative flex flex-col items-center p-3 rounded-xl border transition-all ${
                achievement.unlocked
                  ? "border-primary/30 bg-gradient-to-br from-primary/10 to-transparent"
                  : "border-muted bg-muted/30 opacity-50"
              }`}
              title={achievement.description}
            >
              <div
                className={`h-10 w-10 rounded-full flex items-center justify-center mb-2 ${
                  achievement.unlocked
                    ? `bg-gradient-to-br ${achievement.gradient}`
                    : "bg-muted"
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${
                    achievement.unlocked ? "text-white" : "text-muted-foreground"
                  }`}
                />
              </div>
              <p className="text-xs font-semibold text-center leading-tight">
                {achievement.title}
              </p>
              {achievement.maxProgress && !achievement.unlocked && (
                <div className="w-full mt-2">
                  <div className="h-1 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full bg-gradient-to-r ${achievement.gradient} transition-all`}
                      style={{
                        width: `${(achievement.progress! / achievement.maxProgress) * 100}%`,
                      }}
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground text-center mt-1">
                    {achievement.progress}/{achievement.maxProgress}
                  </p>
                </div>
              )}
              {achievement.unlocked && (
                <div className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-emerald-500 flex items-center justify-center">
                  <span className="text-[10px] text-white">✓</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
