import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  User,
  Bot,
  Trophy,
  CheckCircle,
  AlertCircle,
  Eye,
  Zap,
  Target,
  Flame,
} from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
  difficulty?: "easy" | "intermediate" | "hard";
}

interface Feedback {
  score: number;
  summary: string;
  strengths: string[];
  improvements: string[];
}

interface DifficultyBreakdown {
  easy: number;
  intermediate: number;
  hard: number;
}

interface InterviewDetailsProps {
  interview: {
    id: string;
    role_type: string;
    score: number | null;
    duration_minutes: number | null;
    completed_at: string | null;
    transcript: Message[] | null;
    feedback: Feedback | null;
    difficulty_breakdown: DifficultyBreakdown | null;
  };
  roleNames: Record<string, string>;
}

const difficultyConfig = {
  easy: {
    label: "Easy",
    color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    icon: Zap,
  },
  intermediate: {
    label: "Intermediate",
    color: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    icon: Target,
  },
  hard: {
    label: "Hard",
    color: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    icon: Flame,
  },
};

export function InterviewDetails({ interview, roleNames }: InterviewDetailsProps) {
  const [activeTab, setActiveTab] = useState("transcript");
  
  // Safely parse transcript - ensure it's an array
  const transcript: Message[] = Array.isArray(interview.transcript) ? interview.transcript : [];
  
  // Safely parse feedback - ensure it has required properties
  const feedback: Feedback | null = interview.feedback && typeof interview.feedback === 'object' 
    ? {
        score: interview.feedback.score || 0,
        summary: interview.feedback.summary || '',
        strengths: Array.isArray(interview.feedback.strengths) ? interview.feedback.strengths : [],
        improvements: Array.isArray(interview.feedback.improvements) ? interview.feedback.improvements : [],
      }
    : null;
  
  const difficultyBreakdown = interview.difficulty_breakdown && typeof interview.difficulty_breakdown === 'object'
    ? interview.difficulty_breakdown
    : { easy: 0, intermediate: 0, hard: 0 };
  
  // Group messages by difficulty
  const easyMessages = transcript.filter((m) => m.difficulty === "easy");
  const intermediateMessages = transcript.filter((m) => m.difficulty === "intermediate");
  const hardMessages = transcript.filter((m) => m.difficulty === "hard");

  const formatDate = (date: string | null) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderMessages = (messages: Message[], title: string, difficulty: keyof typeof difficultyConfig) => {
    const config = difficultyConfig[difficulty];
    const Icon = config.icon;
    
    if (messages.length === 0) {
      return (
        <div className="text-center py-8 text-muted-foreground">
          No {title.toLowerCase()} questions in this session
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Icon className="h-5 w-5" />
          <h3 className="font-semibold">{title} Questions</h3>
          <Badge variant="outline" className={config.color}>
            {messages.filter((m) => m.role === "assistant").length} questions
          </Badge>
        </div>
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}
          >
            <div
              className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                message.role === "user"
                  ? "bg-primary/10"
                  : "gradient-primary"
              }`}
            >
              {message.role === "user" ? (
                <User className="h-4 w-4 text-primary" />
              ) : (
                <Bot className="h-4 w-4 text-primary-foreground" />
              )}
            </div>
            <Card
              className={`p-3 max-w-[80%] ${
                message.role === "user"
                  ? "bg-primary/10 border-primary/20"
                  : "bg-muted/50"
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
            </Card>
          </div>
        ))}
      </div>
    );
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-1.5">
          <Eye className="h-4 w-4" />
          View Details
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full gradient-primary flex items-center justify-center">
              <Trophy className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-xl font-bold">
                {roleNames[interview.role_type] || interview.role_type} Interview
              </h2>
              <p className="text-sm text-muted-foreground font-normal">
                {formatDate(interview.completed_at)} • {interview.duration_minutes || 0} min
              </p>
            </div>
            {interview.score && (
              <Badge className="ml-auto text-lg px-4 py-1" variant="outline">
                Score: {interview.score}/100
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        {/* Difficulty Breakdown Summary */}
        <div className="grid grid-cols-3 gap-3 my-4">
          {Object.entries(difficultyConfig).map(([key, config]) => {
            const Icon = config.icon;
            const count = difficultyBreakdown[key as keyof DifficultyBreakdown] || 0;
            return (
              <Card key={key} className={`p-3 ${config.color} border`}>
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  <span className="font-medium">{config.label}</span>
                </div>
                <p className="text-2xl font-bold mt-1">{count}</p>
                <p className="text-xs opacity-70">questions answered</p>
              </Card>
            );
          })}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
          <TabsList className="grid grid-cols-5 w-full">
            <TabsTrigger value="transcript">Full Transcript</TabsTrigger>
            <TabsTrigger value="easy">Easy</TabsTrigger>
            <TabsTrigger value="intermediate">Intermediate</TabsTrigger>
            <TabsTrigger value="hard">Hard</TabsTrigger>
            <TabsTrigger value="feedback">AI Feedback</TabsTrigger>
          </TabsList>

          <ScrollArea className="h-[400px] mt-4 pr-4">
            <TabsContent value="transcript" className="mt-0">
              {transcript.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No transcript available for this interview</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {transcript.map((message, index) => (
                    <div
                      key={index}
                      className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}
                    >
                      <div
                        className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                          message.role === "user"
                            ? "bg-primary/10"
                            : "gradient-primary"
                        }`}
                      >
                        {message.role === "user" ? (
                          <User className="h-4 w-4 text-primary" />
                        ) : (
                          <Bot className="h-4 w-4 text-primary-foreground" />
                        )}
                      </div>
                      <Card
                        className={`p-3 max-w-[80%] ${
                          message.role === "user"
                            ? "bg-primary/10 border-primary/20"
                            : "bg-muted/50"
                        }`}
                      >
                        {message.difficulty && message.role === "assistant" && (
                          <Badge
                            variant="outline"
                            className={`mb-2 text-xs ${difficultyConfig[message.difficulty].color}`}
                          >
                            {difficultyConfig[message.difficulty].label}
                          </Badge>
                        )}
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      </Card>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="easy" className="mt-0">
              {renderMessages(easyMessages, "Easy", "easy")}
            </TabsContent>

            <TabsContent value="intermediate" className="mt-0">
              {renderMessages(intermediateMessages, "Intermediate", "intermediate")}
            </TabsContent>

            <TabsContent value="hard" className="mt-0">
              {renderMessages(hardMessages, "Hard", "hard")}
            </TabsContent>

            <TabsContent value="feedback" className="mt-0">
              {feedback ? (
                <div className="space-y-6">
                  <Card className="p-4 bg-gradient-to-r from-primary/5 to-transparent border-primary/20">
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                      <Trophy className="h-4 w-4 text-primary" />
                      Performance Summary
                    </h3>
                    <p className="text-muted-foreground">{feedback.summary}</p>
                  </Card>

                  <div className="grid grid-cols-2 gap-4">
                    <Card className="p-4 bg-emerald-500/10 border-emerald-500/20">
                      <h3 className="font-semibold text-emerald-400 mb-3 flex items-center gap-2">
                        <CheckCircle className="h-4 w-4" />
                        Strengths
                      </h3>
                      <ul className="space-y-2">
                        {feedback.strengths.map((s, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm">
                            <CheckCircle className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </Card>

                    <Card className="p-4 bg-amber-500/10 border-amber-500/20">
                      <h3 className="font-semibold text-amber-400 mb-3 flex items-center gap-2">
                        <AlertCircle className="h-4 w-4" />
                        Areas to Improve
                      </h3>
                      <ul className="space-y-2">
                        {feedback.improvements.map((s, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm">
                            <span className="text-amber-400 mt-0.5">•</span>
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </Card>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No AI feedback available for this interview</p>
                </div>
              )}
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
