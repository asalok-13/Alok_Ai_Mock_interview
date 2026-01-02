import { useState, useRef, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar3D } from "@/components/interview/Avatar3D";
import { useToast } from "@/hooks/use-toast";
import { useTextToSpeech } from "@/hooks/useTextToSpeech";
import { useSpeechToText } from "@/hooks/useSpeechToText";
import { useQuiz } from "@/hooks/useQuiz";
import { useStudyMaterials } from "@/hooks/useStudyMaterials";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  RefreshCw,
  Send,
  User,
  Bot,
  Sparkles,
  Loader2,
  CheckCircle,
  XCircle,
  Trophy,
  Brain,
  Zap,
  RotateCcw,
  BookOpen,
  Code,
  Newspaper,
  Calculator,
  Languages,
  ArrowLeft,
  Clock,
} from "lucide-react";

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

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ScoreResult {
  score: number;
  summary: string;
  strengths: string[];
  improvements: string[];
}

type DifficultyLevel = "easy" | "intermediate" | "hard" | "mixed";

const difficultyConfig: Record<DifficultyLevel, { label: string; description: string; color: string; icon: string }> = {
  easy: {
    label: "Easy",
    description: "Basic concepts and fundamentals",
    color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20",
    icon: "⚡",
  },
  intermediate: {
    label: "Intermediate", 
    description: "Applied scenarios and real-world problems",
    color: "bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20",
    icon: "🎯",
  },
  hard: {
    label: "Hard",
    description: "Advanced concepts and system design",
    color: "bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20",
    icon: "🔥",
  },
  mixed: {
    label: "Mixed",
    description: "Progressive difficulty from easy to hard",
    color: "bg-primary/10 text-primary border-primary/30 hover:bg-primary/20",
    icon: "🎲",
  },
};

const categoryIcons: Record<string, React.ReactNode> = {
  "Software Developer": <Code className="h-4 w-4" />,
  "Current Affairs": <Newspaper className="h-4 w-4" />,
  "Reasoning": <Brain className="h-4 w-4" />,
  "Aptitude": <Calculator className="h-4 w-4" />,
  "Communication & English": <Languages className="h-4 w-4" />,
};

export default function Interview() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const role = searchParams.get("role") || "python";
  const roleName = roleNames[role] || "Python";
  const { user } = useAuth();
  const { toast } = useToast();
  const { speak, stop: stopSpeaking, isSpeaking: ttsIsSpeaking } = useTextToSpeech();
  const { isRecording, isTranscribing, startListening, stopListening } = useSpeechToText();

  // Interview state
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [hasStarted, setHasStarted] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const [scoreResult, setScoreResult] = useState<ScoreResult | null>(null);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel>("mixed");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Tab and Quiz state
  const [activeTab, setActiveTab] = useState("interview");
  const [selectedCourse, setSelectedCourse] = useState<{
    id: string;
    name: string;
    category: string;
  } | null>(null);
  const [quizDifficulty, setQuizDifficulty] = useState<"hard" | "very_hard">("hard");

  // Quiz hook
  const {
    currentQuestion,
    currentIndex,
    selectedAnswer,
    isAnswered,
    score: quizScore,
    loading: quizLoading,
    error: quizError,
    quizComplete,
    isLastQuestion,
    questions,
    progress,
    generateQuiz,
    selectAnswer,
    submitAnswer,
    nextQuestion,
    resetQuiz,
  } = useQuiz();

  // Study materials
  const { courses, getCoursesByCategory } = useStudyMaterials();
  const coursesByCategory = getCoursesByCategory();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    setIsSpeaking(ttsIsSpeaking);
  }, [ttsIsSpeaking]);

  const speakText = async (text: string) => {
    if (isMuted) return;
    
    try {
      await speak(
        text,
        () => setIsSpeaking(true),
        () => setIsSpeaking(false)
      );
    } catch (error) {
      console.error("TTS error:", error);
      setIsSpeaking(false);
    }
  };

  const streamChat = async (userMessages: Message[]) => {
    const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/interview-chat`;
    const userName = user?.user_metadata?.full_name || "";

    const resp = await fetch(CHAT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
      },
      body: JSON.stringify({ 
        messages: userMessages, 
        role,
        userName,
        difficulty: selectedDifficulty
      }),
    });

    if (!resp.ok) {
      const errorData = await resp.json().catch(() => ({}));
      throw new Error(errorData.error || "Failed to get response");
    }

    if (!resp.body) throw new Error("No response body");

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let textBuffer = "";
    let assistantContent = "";

    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);
    setIsSpeaking(true);

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      textBuffer += decoder.decode(value, { stream: true });

      let newlineIndex: number;
      while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
        let line = textBuffer.slice(0, newlineIndex);
        textBuffer = textBuffer.slice(newlineIndex + 1);

        if (line.endsWith("\r")) line = line.slice(0, -1);
        if (line.startsWith(":") || line.trim() === "") continue;
        if (!line.startsWith("data: ")) continue;

        const jsonStr = line.slice(6).trim();
        if (jsonStr === "[DONE]") break;

        try {
          const parsed = JSON.parse(jsonStr);
          const content = parsed.choices?.[0]?.delta?.content as string | undefined;
          if (content) {
            assistantContent += content;
            setMessages((prev) => {
              const newMessages = [...prev];
              const lastIndex = newMessages.length - 1;
              if (lastIndex >= 0 && newMessages[lastIndex].role === "assistant") {
                newMessages[lastIndex] = { role: "assistant", content: assistantContent };
              }
              return newMessages;
            });
          }
        } catch {
          textBuffer = line + "\n" + textBuffer;
          break;
        }
      }
    }

    setIsSpeaking(false);

    if (assistantContent && !isMuted) {
      speakText(assistantContent);
    }
  };

  const startInterview = async () => {
    setHasStarted(true);
    setIsLoading(true);
    setStartTime(new Date());

    try {
      await streamChat([]);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to start interview",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = { role: "user", content: inputValue };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputValue("");
    setIsLoading(true);

    try {
      await streamChat(newMessages);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to get response",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEndInterview = async () => {
    if (messages.length < 2) {
      toast({
        title: "Too Short",
        description: "Please answer at least one question before ending the interview.",
        variant: "destructive",
      });
      return;
    }

    setIsEnding(true);
    stopSpeaking();

    try {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/score-interview`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ messages, role }),
      });

      if (!response.ok) {
        throw new Error("Failed to score interview");
      }

      const score = await response.json();
      setScoreResult(score);

      const endTime = new Date();
      const durationMinutes = startTime 
        ? Math.round((endTime.getTime() - startTime.getTime()) / 60000) 
        : 1;

      if (user) {
        const transcript = score.transcript_with_difficulty || messages;
        const feedback = {
          score: score.score,
          summary: score.summary,
          strengths: score.strengths,
          improvements: score.improvements,
        };
        const difficultyBreakdown = score.difficulty_breakdown || {
          easy: 0,
          intermediate: 0,
          hard: 0,
        };

        const { error } = await supabase.from("interviews").insert({
          user_id: user.id,
          role_type: role,
          score: score.score,
          duration_minutes: durationMinutes,
          completed_at: endTime.toISOString(),
          transcript: transcript,
          feedback: feedback,
          difficulty_breakdown: difficultyBreakdown,
        });

        if (error) {
          console.error("Failed to save interview:", error);
        }
      }

      toast({
        title: "Interview Complete!",
        description: `Your score: ${score.score}/100`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to score interview. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsEnding(false);
    }
  };

  const handleMicClick = async () => {
    if (isRecording) {
      try {
        const text = await stopListening();
        if (text.trim()) {
          setInputValue(text);
          toast({
            title: "Transcribed",
            description: "Your speech has been converted to text",
          });
        }
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to transcribe speech",
          variant: "destructive",
        });
      }
    } else {
      try {
        await startListening();
        toast({
          title: "Listening...",
          description: "Speak now. Click the mic again to stop.",
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to start recording. Please check microphone permissions.",
          variant: "destructive",
        });
      }
    }
  };

  const handleMuteClick = () => {
    if (isSpeaking) {
      stopSpeaking();
    }
    setIsMuted(!isMuted);
  };

  const handleReset = () => {
    stopSpeaking();
    setMessages([]);
    setHasStarted(false);
    setIsSpeaking(false);
    setScoreResult(null);
    setStartTime(null);
  };

  const handleStartQuiz = () => {
    if (selectedCourse) {
      generateQuiz(
        selectedCourse.category,
        selectedCourse.name,
        selectedCourse.id,
        quizDifficulty
      );
    }
  };

  const handleBackToQuizSelection = () => {
    resetQuiz();
    setSelectedCourse(null);
  };

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return "text-green-500";
    if (percentage >= 60) return "text-amber-500";
    return "text-red-500";
  };

  const finalQuizScore = questions.length > 0 ? Math.round((quizScore / questions.length) * 100) : 0;

  // Score result view for interview
  if (scoreResult) {
    return (
      <DashboardLayout>
        <div className="p-8 max-w-2xl mx-auto">
          <Card variant="glass" className="p-8 text-center">
            <div className="mb-6">
              <div className="h-20 w-20 rounded-full gradient-primary mx-auto flex items-center justify-center mb-4">
                <Trophy className="h-10 w-10 text-primary-foreground" />
              </div>
              <h1 className="text-3xl font-bold font-display mb-2">Interview Complete!</h1>
              <p className="text-muted-foreground">{roleName} Mock Interview</p>
            </div>

            <div className="mb-8">
              <div className="text-6xl font-bold gradient-text mb-2">{scoreResult.score}</div>
              <p className="text-muted-foreground">out of 100</p>
            </div>

            <p className="text-lg mb-6">{scoreResult.summary}</p>

            <div className="grid grid-cols-2 gap-4 mb-8 text-left">
              <Card className="p-4 bg-emerald-500/10 border-emerald-500/20">
                <h3 className="font-semibold text-emerald-400 mb-2">Strengths</h3>
                <ul className="text-sm space-y-1">
                  {scoreResult.strengths.map((s, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </Card>
              <Card className="p-4 bg-amber-500/10 border-amber-500/20">
                <h3 className="font-semibold text-amber-400 mb-2">Areas to Improve</h3>
                <ul className="text-sm space-y-1">
                  {scoreResult.improvements.map((s, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-amber-400 mt-0.5">•</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>

            <div className="flex gap-3 justify-center">
              <Button variant="outline" onClick={() => navigate("/dashboard")}>
                Back to Dashboard
              </Button>
              <Button variant="gradient" onClick={handleReset}>
                Try Again
              </Button>
            </div>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-6">
        {/* Mode Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold font-display">Practice Zone</h1>
              <p className="text-muted-foreground">Interview practice and quiz challenges</p>
            </div>
            <TabsList className="grid grid-cols-2 w-80">
              <TabsTrigger value="interview" className="flex items-center gap-2">
                <Mic className="h-4 w-4" />
                Mock Interview
              </TabsTrigger>
              <TabsTrigger value="quiz" className="flex items-center gap-2">
                <Brain className="h-4 w-4" />
                Quiz Challenge
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Interview Tab */}
          <TabsContent value="interview" className="mt-0">
            <div className="flex h-[calc(100vh-180px)]">
              {/* Main Interview Area */}
              <div className="flex-1 flex flex-col">
                {/* Header */}
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`h-2 w-2 rounded-full ${hasStarted ? "bg-emerald-400 animate-pulse" : "bg-muted-foreground"}`} />
                      <span className={`text-sm font-medium ${hasStarted ? "text-emerald-400" : "text-muted-foreground"}`}>
                        {hasStarted ? "Live Interview" : "Ready to Start"}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold font-display flex items-center gap-3">
                      <span className="gradient-text">{roleName}</span> Mock Interview
                      {hasStarted && (
                        <span className={`text-xs font-medium px-2 py-1 rounded-full border ${difficultyConfig[selectedDifficulty].color}`}>
                          {difficultyConfig[selectedDifficulty].icon} {difficultyConfig[selectedDifficulty].label}
                        </span>
                      )}
                    </h2>
                  </div>
                  {hasStarted && (
                    <Button 
                      variant="destructive" 
                      onClick={handleEndInterview}
                      disabled={isEnding || isLoading}
                    >
                      {isEnding ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          Scoring...
                        </>
                      ) : (
                        "End & Get Score"
                      )}
                    </Button>
                  )}
                </div>

                {/* 3D Avatar Area */}
                <Card variant="glass" className="flex-1 mb-4 relative overflow-hidden">
                  {!hasStarted ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-6">
                      <div className="w-40 h-40 mb-4">
                        <Avatar3D isSpeaking={false} />
                      </div>
                      <h2 className="text-xl font-bold font-display mb-2">Ready for Your Interview?</h2>
                      <p className="text-muted-foreground mb-4 text-center max-w-md text-sm">
                        Choose your difficulty level for this {roleName} mock interview
                      </p>

                      {/* Difficulty Selection */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4 w-full max-w-xl">
                        {(Object.keys(difficultyConfig) as DifficultyLevel[]).map((level) => {
                          const config = difficultyConfig[level];
                          const isSelected = selectedDifficulty === level;
                          return (
                            <button
                              key={level}
                              onClick={() => setSelectedDifficulty(level)}
                              className={`p-3 rounded-xl border-2 transition-all ${config.color} ${
                                isSelected ? "ring-2 ring-offset-2 ring-offset-background scale-105" : "opacity-70"
                              }`}
                            >
                              <div className="text-xl mb-1">{config.icon}</div>
                              <div className="font-semibold text-sm">{config.label}</div>
                              <div className="text-xs opacity-80 line-clamp-1">{config.description}</div>
                            </button>
                          );
                        })}
                      </div>

                      <Button variant="gradient" size="lg" onClick={startInterview} disabled={isLoading}>
                        {isLoading ? (
                          <Loader2 className="h-5 w-5 animate-spin mr-2" />
                        ) : (
                          <Sparkles className="h-5 w-5 mr-2" />
                        )}
                        Start Interview
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-64 h-64">
                          <Avatar3D isSpeaking={isSpeaking} />
                        </div>
                      </div>

                      <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20">
                        <Sparkles className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium text-primary">AI Interviewer</span>
                      </div>

                      {isSpeaking && (
                        <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                          <div className="flex gap-0.5">
                            {[...Array(3)].map((_, i) => (
                              <div
                                key={i}
                                className="w-1 bg-emerald-400 rounded-full animate-pulse"
                                style={{
                                  height: `${8 + Math.random() * 8}px`,
                                  animationDelay: `${i * 0.15}s`,
                                }}
                              />
                            ))}
                          </div>
                          <span className="text-sm font-medium text-emerald-400">Speaking</span>
                        </div>
                      )}

                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3">
                        <Button
                          variant={isRecording ? "destructive" : "gradient"}
                          size="lg"
                          className="rounded-full h-12 w-12"
                          onClick={handleMicClick}
                          disabled={isTranscribing || isLoading}
                        >
                          {isTranscribing ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                          ) : isRecording ? (
                            <MicOff className="h-5 w-5" />
                          ) : (
                            <Mic className="h-5 w-5" />
                          )}
                        </Button>
                        <Button
                          variant="glass"
                          size="icon"
                          className="rounded-full h-10 w-10"
                          onClick={handleMuteClick}
                        >
                          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                        </Button>
                        <Button 
                          variant="glass" 
                          size="icon" 
                          className="rounded-full h-10 w-10"
                          onClick={handleReset}
                        >
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                      </div>
                    </>
                  )}
                </Card>

                {/* Chat Input */}
                {hasStarted && (
                  <div className="flex gap-3">
                    <div className="flex-1 relative">
                      <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                        placeholder={isRecording ? "Listening... speak now" : "Type your answer or click the mic..."}
                        className="w-full h-11 px-4 pr-12 rounded-xl bg-muted border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-foreground placeholder:text-muted-foreground"
                        disabled={isLoading || isRecording}
                      />
                    </div>
                    <Button variant="gradient" onClick={handleSend} disabled={isLoading || !inputValue.trim()}>
                      {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                    </Button>
                  </div>
                )}
              </div>

              {/* Chat Sidebar */}
              <div className="w-80 border-l border-border pl-6 ml-6 flex flex-col">
                <h2 className="text-lg font-bold font-display mb-4">Conversation</h2>

                <div className="flex-1 overflow-y-auto space-y-3">
                  {messages.length === 0 && !hasStarted && (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                      <Bot className="h-10 w-10 text-muted-foreground mb-3" />
                      <p className="text-sm text-muted-foreground">
                        Start your interview to begin
                      </p>
                    </div>
                  )}

                  {messages.map((message, index) => (
                    <div
                      key={index}
                      className={`flex gap-2 ${message.role === "user" ? "flex-row-reverse" : ""}`}
                    >
                      <div
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                          message.role === "user" ? "gradient-secondary" : "gradient-primary"
                        }`}
                      >
                        {message.role === "user" ? (
                          <User className="h-3.5 w-3.5 text-secondary-foreground" />
                        ) : (
                          <Bot className="h-3.5 w-3.5 text-primary-foreground" />
                        )}
                      </div>
                      <div
                        className={`rounded-xl px-3 py-2 max-w-[85%] ${
                          message.role === "user"
                            ? "bg-secondary text-secondary-foreground"
                            : "bg-muted text-foreground"
                        }`}
                      >
                        <p className="text-xs whitespace-pre-wrap">{message.content || "..."}</p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Quiz Tab */}
          <TabsContent value="quiz" className="mt-0">
            {/* Quiz Course Selection */}
            {!selectedCourse && !quizLoading && !currentQuestion && (
              <div className="space-y-6">
                {/* Difficulty Selection */}
                <Card className="p-4">
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <Zap className="h-5 w-5 text-primary" />
                    Select Difficulty
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => setQuizDifficulty("hard")}
                      className={cn(
                        "p-4 rounded-xl border-2 transition-all text-left",
                        quizDifficulty === "hard"
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-primary/50"
                      )}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Brain className="h-5 w-5 text-amber-500" />
                        <span className="font-semibold">Hard</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Challenging questions requiring solid understanding
                      </p>
                    </button>
                    <button
                      onClick={() => setQuizDifficulty("very_hard")}
                      className={cn(
                        "p-4 rounded-xl border-2 transition-all text-left",
                        quizDifficulty === "very_hard"
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-primary/50"
                      )}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Zap className="h-5 w-5 text-red-500" />
                        <span className="font-semibold">Very Hard</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Expert-level questions with tricky edge cases
                      </p>
                    </button>
                  </div>
                </Card>

                {/* Course Categories */}
                {Object.entries(coursesByCategory).map(([category, categoryCourses]) => (
                  <div key={category}>
                    <div className="flex items-center gap-2 mb-3">
                      {categoryIcons[category]}
                      <h2 className="text-lg font-semibold">{category}</h2>
                      <Badge variant="secondary">{categoryCourses.length}</Badge>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {categoryCourses.map((course) => {
                        const courseProgress = progress.find((p) => p.category === course.name);
                        return (
                          <Card
                            key={course.id}
                            className={cn(
                              "cursor-pointer transition-all hover:shadow-lg hover:scale-[1.02] p-4",
                              selectedCourse?.id === course.id && "ring-2 ring-primary"
                            )}
                            onClick={() =>
                              setSelectedCourse({
                                id: course.id,
                                name: course.name,
                                category: course.category,
                              })
                            }
                          >
                            <h3 className="font-semibold text-sm mb-1">{course.name}</h3>
                            <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                              {course.description}
                            </p>
                            {courseProgress && (
                              <div className="flex items-center gap-1 text-xs text-amber-500">
                                <Trophy className="h-3 w-3" />
                                Best: {courseProgress.best_score}%
                              </div>
                            )}
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {/* Start Quiz Button */}
                {selectedCourse && (
                  <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
                    <Button size="lg" className="shadow-lg px-8" onClick={handleStartQuiz}>
                      <Brain className="h-5 w-5 mr-2" />
                      Start {quizDifficulty === "very_hard" ? "Very Hard" : "Hard"} Quiz - {selectedCourse.name}
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* Quiz Loading */}
            {quizLoading && (
              <Card className="p-12">
                <div className="flex flex-col items-center justify-center text-center">
                  <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 animate-pulse">
                    <Brain className="h-8 w-8 text-primary animate-spin" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Generating Questions...</h3>
                  <p className="text-muted-foreground">
                    AI is creating unique {quizDifficulty === "very_hard" ? "very hard" : "hard"} questions
                  </p>
                </div>
              </Card>
            )}

            {/* Quiz Error */}
            {quizError && (
              <Card className="p-8 border-destructive">
                <div className="flex flex-col items-center text-center">
                  <XCircle className="h-12 w-12 text-destructive mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Failed to Generate Quiz</h3>
                  <p className="text-muted-foreground mb-4">{quizError}</p>
                  <Button onClick={handleBackToQuizSelection}>Try Again</Button>
                </div>
              </Card>
            )}

            {/* Quiz In Progress */}
            {currentQuestion && !quizComplete && !quizLoading && (
              <div className="max-w-3xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                  <Button variant="ghost" size="sm" onClick={handleBackToQuizSelection}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                  </Button>
                  <Badge variant={quizDifficulty === "very_hard" ? "destructive" : "secondary"}>
                    {quizDifficulty === "very_hard" ? "Very Hard" : "Hard"} - {selectedCourse?.name}
                  </Badge>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      Question {currentIndex + 1} of {questions.length}
                    </span>
                    <span className="font-medium">Score: {quizScore}/{currentIndex + (isAnswered ? 1 : 0)}</span>
                  </div>
                  <Progress value={((currentIndex + 1) / questions.length) * 100} className="h-2" />
                </div>

                <Card className="overflow-hidden">
                  <div className="p-6 bg-muted/50">
                    <p className="text-lg font-medium leading-relaxed">{currentQuestion.question}</p>
                  </div>
                  <div className="p-6">
                    <RadioGroup
                      value={selectedAnswer?.toString()}
                      onValueChange={(v) => selectAnswer(parseInt(v))}
                      className="space-y-3"
                    >
                      {currentQuestion.options.map((option, index) => {
                        const isCorrect = index === currentQuestion.correctIndex;
                        const isSelected = selectedAnswer === index;

                        return (
                          <Label
                            key={index}
                            className={cn(
                              "flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all",
                              !isAnswered && isSelected && "border-primary bg-primary/5",
                              !isAnswered && !isSelected && "border-border hover:border-primary/50",
                              isAnswered && isCorrect && "border-green-500 bg-green-500/10",
                              isAnswered && isSelected && !isCorrect && "border-red-500 bg-red-500/10"
                            )}
                          >
                            <RadioGroupItem
                              value={index.toString()}
                              disabled={isAnswered}
                              className="shrink-0"
                            />
                            <span className="flex-1">{option}</span>
                            {isAnswered && isCorrect && (
                              <CheckCircle className="h-5 w-5 text-green-500 shrink-0" />
                            )}
                            {isAnswered && isSelected && !isCorrect && (
                              <XCircle className="h-5 w-5 text-red-500 shrink-0" />
                            )}
                          </Label>
                        );
                      })}
                    </RadioGroup>

                    {isAnswered && currentQuestion.explanation && (
                      <div className="mt-6 p-4 rounded-lg bg-muted/50 border">
                        <p className="text-sm font-medium mb-1">Explanation:</p>
                        <p className="text-sm text-muted-foreground">{currentQuestion.explanation}</p>
                      </div>
                    )}
                  </div>
                </Card>

                <div className="flex justify-end">
                  {!isAnswered ? (
                    <Button onClick={submitAnswer} disabled={selectedAnswer === null} size="lg">
                      Submit Answer
                    </Button>
                  ) : (
                    <Button onClick={nextQuestion} size="lg">
                      {isLastQuestion ? "See Results" : "Next Question"}
                    </Button>
                  )}
                </div>
              </div>
            )}

            {/* Quiz Complete */}
            {quizComplete && (
              <Card className="max-w-2xl mx-auto overflow-hidden">
                <div className="p-8 text-center bg-gradient-to-r from-primary/10 to-primary/5">
                  <div className={cn(
                    "h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-4",
                    finalQuizScore >= 80 ? "bg-green-500/20" : finalQuizScore >= 60 ? "bg-amber-500/20" : "bg-red-500/20"
                  )}>
                    <Trophy className={cn(
                      "h-10 w-10",
                      finalQuizScore >= 80 ? "text-green-500" : finalQuizScore >= 60 ? "text-amber-500" : "text-red-500"
                    )} />
                  </div>
                  <h2 className="text-2xl font-bold mb-1">Quiz Complete!</h2>
                  <p className="text-muted-foreground">{selectedCourse?.name}</p>
                </div>
                <div className="p-8">
                  <div className="text-center mb-8">
                    <p className={cn("text-6xl font-bold mb-2", getScoreColor(finalQuizScore))}>
                      {finalQuizScore}%
                    </p>
                    <p className="text-muted-foreground">
                      {quizScore} out of {questions.length} correct
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-8">
                    <div className="text-center p-4 rounded-lg bg-muted/50">
                      <CheckCircle className="h-6 w-6 mx-auto text-green-500 mb-2" />
                      <p className="text-2xl font-bold">{quizScore}</p>
                      <p className="text-xs text-muted-foreground">Correct</p>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-muted/50">
                      <XCircle className="h-6 w-6 mx-auto text-red-500 mb-2" />
                      <p className="text-2xl font-bold">{questions.length - quizScore}</p>
                      <p className="text-xs text-muted-foreground">Incorrect</p>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-muted/50">
                      <Clock className="h-6 w-6 mx-auto text-primary mb-2" />
                      <p className="text-2xl font-bold">{questions.length}</p>
                      <p className="text-xs text-muted-foreground">Questions</p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <Button variant="outline" className="flex-1" onClick={handleBackToQuizSelection}>
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Choose Another
                    </Button>
                    <Button className="flex-1" onClick={handleStartQuiz}>
                      <RotateCcw className="h-4 w-4 mr-2" />
                      Try Again
                    </Button>
                  </div>
                </div>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
