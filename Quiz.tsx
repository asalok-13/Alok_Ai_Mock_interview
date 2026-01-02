import { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Brain, Zap, Trophy, Clock, CheckCircle, XCircle, RotateCcw, Sparkles, Timer, AlertTriangle } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useQuiz } from "@/hooks/useQuiz";
import { useStudyMaterials } from "@/hooks/useStudyMaterials";
import { useQuizTimer } from "@/hooks/useQuizTimer";
import { cn } from "@/lib/utils";

const QUESTION_TIME_LIMIT = 30; // 30 seconds per question
const TOTAL_TIME_LIMIT = 300; // 5 minutes total

const categoryIcons: Record<string, React.ReactNode> = {
  "Software Developer": <Brain className="h-5 w-5" />,
  "Current Affairs": <Sparkles className="h-5 w-5" />,
  "Reasoning": <Brain className="h-5 w-5" />,
  "Aptitude": <Zap className="h-5 w-5" />,
  "Communication & English": <Sparkles className="h-5 w-5" />,
};

export default function Quiz() {
  const navigate = useNavigate();
  const [selectedCourse, setSelectedCourse] = useState<{
    id: string;
    name: string;
    category: string;
  } | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<"hard" | "very_hard">("hard");
  const [timeoutTriggered, setTimeoutTriggered] = useState(false);
  const [finalTimeTaken, setFinalTimeTaken] = useState(0);

  const {
    currentQuestion,
    currentIndex,
    selectedAnswer,
    isAnswered,
    score,
    loading,
    error,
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

  const { getCoursesByCategory, loading: coursesLoading } = useStudyMaterials();
  const coursesByCategory = getCoursesByCategory();
  const hasCourses = Object.keys(coursesByCategory).length > 0;
  const isLoading = loading || coursesLoading;
  const quizInProgress = !!currentQuestion && !quizComplete && !isLoading;

  // Timer callbacks
  const handleQuestionTimeout = useCallback(() => {
    if (!isAnswered && !timeoutTriggered) {
      setTimeoutTriggered(true);
      submitAnswer(); // Auto-submit when time runs out
    }
  }, [isAnswered, submitAnswer, timeoutTriggered]);

  const handleTotalTimeout = useCallback(() => {
    if (!quizComplete) {
      // Force complete the quiz when total time runs out
      if (!isAnswered) {
        submitAnswer();
      }
      // Move to completion after a brief delay
      setTimeout(() => {
        if (isLastQuestion) {
          nextQuestion();
        } else {
          // Skip remaining questions and complete
          while (!quizComplete) {
            nextQuestion();
          }
        }
      }, 500);
    }
  }, [quizComplete, isAnswered, submitAnswer, isLastQuestion, nextQuestion]);

  const {
    questionTime,
    totalTime,
    questionTimeFormatted,
    totalTimeFormatted,
    questionTimePercent,
    totalTimePercent,
    resetTimers,
  } = useQuizTimer({
    questionTimeLimit: QUESTION_TIME_LIMIT,
    totalTimeLimit: TOTAL_TIME_LIMIT,
    isActive: quizInProgress && !isAnswered,
    onQuestionTimeout: handleQuestionTimeout,
    onTotalTimeout: handleTotalTimeout,
    currentIndex,
  });

  // Reset timeout flag when moving to next question
  useEffect(() => {
    setTimeoutTriggered(false);
  }, [currentIndex]);

  // Capture final time when quiz completes
  useEffect(() => {
    if (quizComplete) {
      setFinalTimeTaken(TOTAL_TIME_LIMIT - totalTime);
    }
  }, [quizComplete, totalTime]);

  const handleStartQuiz = () => {
    if (selectedCourse) {
      resetTimers();
      setFinalTimeTaken(0);
      generateQuiz(
        selectedCourse.category,
        selectedCourse.name,
        selectedCourse.id,
        selectedDifficulty
      );
    }
  };

  const handleBackToSelection = () => {
    resetQuiz();
    resetTimers();
    setSelectedCourse(null);
    setFinalTimeTaken(0);
  };

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return "text-green-500";
    if (percentage >= 60) return "text-amber-500";
    return "text-red-500";
  };

  const getTimerColor = (percent: number) => {
    if (percent > 50) return "bg-green-500";
    if (percent > 25) return "bg-amber-500";
    return "bg-red-500";
  };

  const finalScore = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => (selectedCourse && !quizComplete ? handleBackToSelection() : navigate("/dashboard"))}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Quiz Challenge</h1>
            <p className="text-muted-foreground">
              {selectedCourse ? selectedCourse.name : "Test your knowledge with AI-generated questions"}
            </p>
          </div>
        </div>

        {/* Course & Difficulty Selection */}
        {!currentQuestion && !quizComplete && !isLoading && hasCourses && (
          <div className="space-y-8">
            {/* Difficulty Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Zap className="h-5 w-5 text-primary" />
                  Select Difficulty
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setSelectedDifficulty("hard")}
                    className={cn(
                      "p-4 rounded-xl border-2 transition-all text-left",
                      selectedDifficulty === "hard"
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
                    onClick={() => setSelectedDifficulty("very_hard")}
                    className={cn(
                      "p-4 rounded-xl border-2 transition-all text-left",
                      selectedDifficulty === "very_hard"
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
              </CardContent>
            </Card>

            {/* Course Selection by Category */}
            {Object.entries(coursesByCategory).map(([category, categoryCourses]) => (
              <div key={category}>
                <div className="flex items-center gap-2 mb-4">
                  {categoryIcons[category]}
                  <h2 className="text-lg font-semibold">{category}</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {categoryCourses.map((course) => {
                    const courseProgress = progress.find((p) => p.category === course.name);
                    return (
                      <Card
                        key={course.id}
                        className={cn(
                          "cursor-pointer transition-all hover:shadow-lg hover:scale-[1.02]",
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
                        <CardContent className="p-4">
                          <h3 className="font-semibold mb-1">{course.name}</h3>
                          <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                            {course.description}
                          </p>
                          {courseProgress && (
                            <div className="flex items-center gap-2 text-xs">
                              <Trophy className="h-3.5 w-3.5 text-amber-500" />
                              <span>Best: {courseProgress.best_score}%</span>
                              <span className="text-muted-foreground">
                                ({courseProgress.total_quizzes} quizzes)
                              </span>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Start Quiz Button */}
            {selectedCourse && (
              <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
                <Button
                  size="lg"
                  className="shadow-lg px-8"
                  onClick={handleStartQuiz}
                >
                  <Brain className="h-5 w-5 mr-2" />
                  Start {selectedDifficulty === "very_hard" ? "Very Hard" : "Hard"} Quiz
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Loading State */}
        {(isLoading || (coursesLoading && !hasCourses)) && !currentQuestion && (
          <Card className="p-12">
            <div className="flex flex-col items-center justify-center text-center">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 animate-pulse">
                <Brain className="h-8 w-8 text-primary animate-spin" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                {coursesLoading && !loading ? "Loading Courses..." : "Generating Questions..."}
              </h3>
              <p className="text-muted-foreground">
                {coursesLoading && !loading 
                  ? "Fetching available courses for you"
                  : `AI is creating unique ${selectedDifficulty === "very_hard" ? "very hard" : "hard"} questions for you`}
              </p>
            </div>
          </Card>
        )}

        {/* Error State */}
        {error && (
          <Card className="p-8 border-destructive">
            <div className="flex flex-col items-center text-center">
              <XCircle className="h-12 w-12 text-destructive mb-4" />
              <h3 className="text-lg font-semibold mb-2">Failed to Generate Quiz</h3>
              <p className="text-muted-foreground mb-4">{error}</p>
              <Button onClick={handleBackToSelection}>Try Again</Button>
            </div>
          </Card>
        )}

        {/* Empty State when no courses */}
        {!isLoading && !currentQuestion && !quizComplete && !hasCourses && !error && (
          <Card className="p-12">
            <div className="flex flex-col items-center justify-center text-center space-y-4">
              <Brain className="h-10 w-10 text-primary" />
              <h3 className="text-xl font-semibold">No courses available</h3>
              <p className="text-muted-foreground max-w-md">
                We couldn't find any quiz courses. Please check the Study Materials section or try again later.
              </p>
              <Button onClick={() => navigate("/study-materials")}>
                Browse Study Materials
              </Button>
            </div>
          </Card>
        )}

        {/* Quiz In Progress */}
        {currentQuestion && !quizComplete && !isLoading && (
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Timers */}
            <div className="grid grid-cols-2 gap-4">
              {/* Per-Question Timer */}
              <Card className={cn(
                "p-4 transition-all",
                questionTime <= 10 && !isAnswered && "border-red-500 animate-pulse"
              )}>
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "h-10 w-10 rounded-full flex items-center justify-center",
                    questionTime <= 10 && !isAnswered ? "bg-red-500/20" : "bg-primary/10"
                  )}>
                    <Timer className={cn(
                      "h-5 w-5",
                      questionTime <= 10 && !isAnswered ? "text-red-500" : "text-primary"
                    )} />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground">Question Time</p>
                    <p className={cn(
                      "text-xl font-bold tabular-nums",
                      questionTime <= 10 && !isAnswered ? "text-red-500" : ""
                    )}>
                      {questionTimeFormatted}
                    </p>
                  </div>
                </div>
                <Progress 
                  value={questionTimePercent} 
                  className={cn("h-1.5 mt-2", questionTime <= 10 && !isAnswered && "[&>div]:bg-red-500")}
                />
              </Card>

              {/* Total Quiz Timer */}
              <Card className={cn(
                "p-4 transition-all",
                totalTime <= 60 && "border-amber-500"
              )}>
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "h-10 w-10 rounded-full flex items-center justify-center",
                    totalTime <= 60 ? "bg-amber-500/20" : "bg-muted"
                  )}>
                    <Clock className={cn(
                      "h-5 w-5",
                      totalTime <= 60 ? "text-amber-500" : "text-muted-foreground"
                    )} />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground">Total Time</p>
                    <p className={cn(
                      "text-xl font-bold tabular-nums",
                      totalTime <= 60 ? "text-amber-500" : ""
                    )}>
                      {totalTimeFormatted}
                    </p>
                  </div>
                </div>
                <Progress 
                  value={totalTimePercent} 
                  className={cn("h-1.5 mt-2", totalTime <= 60 && "[&>div]:bg-amber-500")}
                />
              </Card>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <Badge variant={selectedDifficulty === "very_hard" ? "destructive" : "secondary"}>
                  {selectedDifficulty === "very_hard" ? "Very Hard" : "Hard"}
                </Badge>
              </div>
              <Progress value={((currentIndex + 1) / questions.length) * 100} className="h-2" />
            </div>

            {/* Question Card */}
            <Card className="overflow-hidden">
              <CardHeader className="bg-muted/50">
                <CardTitle className="text-lg font-medium leading-relaxed">
                  {currentQuestion.question}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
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

                {/* Timeout Warning */}
                {isAnswered && timeoutTriggered && selectedAnswer === null && (
                  <div className="mt-6 p-4 rounded-lg bg-amber-500/10 border border-amber-500/50 flex items-center gap-3">
                    <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
                    <p className="text-sm text-amber-600 dark:text-amber-400">
                      Time ran out! The question was auto-submitted.
                    </p>
                  </div>
                )}

                {/* Explanation */}
                {isAnswered && currentQuestion.explanation && (
                  <div className="mt-6 p-4 rounded-lg bg-muted/50 border">
                    <p className="text-sm font-medium mb-1">Explanation:</p>
                    <p className="text-sm text-muted-foreground">
                      {currentQuestion.explanation}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-primary" />
                <span className="font-medium">
                  Score: {score}/{currentIndex + (isAnswered ? 1 : 0)}
                </span>
              </div>
              {!isAnswered ? (
                <Button
                  onClick={submitAnswer}
                  disabled={selectedAnswer === null}
                  size="lg"
                >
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
            <CardHeader className="text-center bg-gradient-to-r from-primary/10 to-primary/5">
              <div className="mx-auto mb-4">
                <div className={cn(
                  "h-20 w-20 rounded-full flex items-center justify-center mx-auto",
                  finalScore >= 80 ? "bg-green-500/20" : finalScore >= 60 ? "bg-amber-500/20" : "bg-red-500/20"
                )}>
                  <Trophy className={cn(
                    "h-10 w-10",
                    finalScore >= 80 ? "text-green-500" : finalScore >= 60 ? "text-amber-500" : "text-red-500"
                  )} />
                </div>
              </div>
              <CardTitle className="text-2xl">Quiz Complete!</CardTitle>
              <p className="text-muted-foreground">{selectedCourse?.name}</p>
            </CardHeader>
            <CardContent className="p-8">
              <div className="text-center mb-8">
                <p className={cn("text-6xl font-bold mb-2", getScoreColor(finalScore))}>
                  {finalScore}%
                </p>
                <p className="text-muted-foreground">
                  You got {score} out of {questions.length} questions correct
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="text-center p-4 rounded-lg bg-muted/50">
                  <CheckCircle className="h-6 w-6 mx-auto text-green-500 mb-2" />
                  <p className="text-2xl font-bold">{score}</p>
                  <p className="text-xs text-muted-foreground">Correct</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-muted/50">
                  <XCircle className="h-6 w-6 mx-auto text-red-500 mb-2" />
                  <p className="text-2xl font-bold">{questions.length - score}</p>
                  <p className="text-xs text-muted-foreground">Incorrect</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-muted/50">
                  <Timer className="h-6 w-6 mx-auto text-primary mb-2" />
                  <p className="text-2xl font-bold">
                    {Math.floor(finalTimeTaken / 60)}:{(finalTimeTaken % 60).toString().padStart(2, "0")}
                  </p>
                  <p className="text-xs text-muted-foreground">Time Taken</p>
                </div>
              </div>

              <div className="flex gap-4">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={handleBackToSelection}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Choose Another Topic
                </Button>
                <Button className="flex-1" onClick={handleStartQuiz}>
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Try Again
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
