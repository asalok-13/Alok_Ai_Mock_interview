import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Trophy, Medal, Crown, User } from "lucide-react";

interface LeaderboardEntry {
  user_id: string;
  full_name: string;
  total_interviews: number;
  avg_score: number;
  best_score: number;
}

export function Leaderboard() {
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      // Fetch all interviews with scores
      const { data: interviews, error: interviewsError } = await supabase
        .from("interviews")
        .select("user_id, score")
        .not("score", "is", null);

      if (interviewsError) throw interviewsError;

      if (!interviews || interviews.length === 0) {
        setLeaders([]);
        setLoading(false);
        return;
      }

      // Get unique user IDs
      const userIds = [...new Set(interviews.map((i) => i.user_id))];

      // Fetch profiles separately
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", userIds);

      if (profilesError) {
        console.error("Error fetching profiles:", profilesError);
      }

      // Create a map of user_id to full_name
      const profileMap: Record<string, string> = {};
      profiles?.forEach((profile) => {
        profileMap[profile.id] = profile.full_name || "Anonymous";
      });

      // Aggregate scores by user
      const userStats: Record<string, { 
        full_name: string; 
        scores: number[]; 
        total: number 
      }> = {};

      interviews?.forEach((interview) => {
        const userId = interview.user_id;
        const fullName = profileMap[userId] || "Anonymous";
        
        if (!userStats[userId]) {
          userStats[userId] = { full_name: fullName, scores: [], total: 0 };
        }
        if (interview.score !== null) {
          userStats[userId].scores.push(interview.score);
          userStats[userId].total++;
        }
      });

      // Calculate leaderboard entries
      const leaderboardData: LeaderboardEntry[] = Object.entries(userStats)
        .filter(([_, stats]) => stats.scores.length > 0)
        .map(([user_id, stats]) => ({
          user_id,
          full_name: stats.full_name,
          total_interviews: stats.total,
          avg_score: Math.round(
            stats.scores.reduce((a, b) => a + b, 0) / stats.scores.length
          ),
          best_score: Math.max(...stats.scores),
        }))
        .sort((a, b) => b.avg_score - a.avg_score)
        .slice(0, 10);

      setLeaders(leaderboardData);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="h-5 w-5 text-yellow-400" />;
      case 2:
        return <Medal className="h-5 w-5 text-gray-300" />;
      case 3:
        return <Medal className="h-5 w-5 text-amber-600" />;
      default:
        return <span className="w-5 text-center font-bold text-muted-foreground">{rank}</span>;
    }
  };

  const getRankStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-gradient-to-r from-yellow-500/20 to-amber-500/10 border-yellow-500/30";
      case 2:
        return "bg-gradient-to-r from-gray-400/20 to-gray-300/10 border-gray-400/30";
      case 3:
        return "bg-gradient-to-r from-amber-700/20 to-amber-600/10 border-amber-600/30";
      default:
        return "bg-muted/50";
    }
  };

  if (loading) {
    return (
      <Card variant="glass" className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="h-5 w-5 text-primary" />
          <h3 className="text-xl font-bold font-display">Leaderboard</h3>
        </div>
        <div className="flex items-center justify-center py-8">
          <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      </Card>
    );
  }

  return (
    <Card variant="glass" className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <Trophy className="h-5 w-5 text-primary" />
        <h3 className="text-xl font-bold font-display">Leaderboard</h3>
      </div>

      {leaders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <User className="h-10 w-10 text-muted-foreground mb-3" />
          <p className="text-muted-foreground">No rankings yet</p>
          <p className="text-sm text-muted-foreground">Complete interviews to appear here!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {leaders.map((leader, index) => (
            <div
              key={leader.user_id}
              className={`flex items-center justify-between p-3 rounded-lg border transition-all hover:scale-[1.02] ${getRankStyle(index + 1)}`}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 flex justify-center">
                  {getRankIcon(index + 1)}
                </div>
                <div>
                  <p className="font-semibold">{leader.full_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {leader.total_interviews} interview{leader.total_interviews !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-primary">{leader.avg_score}</p>
                <p className="text-xs text-muted-foreground">avg score</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
