import { useNavigate } from "react-router-dom";
import { BookOpen, Download, Lock, PlayCircle, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useStudyMaterials } from "@/hooks/useStudyMaterials";
import { useSubscription } from "@/hooks/useSubscription";

export function LearningProgress() {
  const navigate = useNavigate();
  const {
    courses,
    getMaterialsByCourse,
    getCourseProgress,
    getEnrolledCourses,
    getDownloadedMaterials,
    getLockedMaterials,
  } = useStudyMaterials();

  const { currentPlan } = useSubscription();
  const hasFullAccess = currentPlan !== "free";

  const enrolledCourses = getEnrolledCourses();
  const downloadedMaterials = getDownloadedMaterials();
  const lockedMaterials = getLockedMaterials(hasFullAccess);

  // Calculate overall progress
  const totalMaterials = courses.reduce(
    (acc, course) => acc + getMaterialsByCourse(course.id).length,
    0
  );
  const totalViewed = courses.reduce(
    (acc, course) => acc + getCourseProgress(course.id),
    0
  );
  const overallProgress = totalMaterials > 0 ? (totalViewed / totalMaterials) * 100 : 0;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Learning Progress</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/study-materials")}
          >
            View All
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overall Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Overall Progress</span>
            <span className="font-medium">{Math.round(overallProgress)}%</span>
          </div>
          <Progress value={overallProgress} className="h-2" />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center p-3 rounded-lg bg-primary/5">
            <BookOpen className="h-5 w-5 mx-auto text-primary mb-1" />
            <p className="text-lg font-bold">{enrolledCourses.length}</p>
            <p className="text-xs text-muted-foreground">Enrolled</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-green-500/5">
            <Download className="h-5 w-5 mx-auto text-green-600 mb-1" />
            <p className="text-lg font-bold">{downloadedMaterials.length}</p>
            <p className="text-xs text-muted-foreground">Downloaded</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-amber-500/5">
            <Lock className="h-5 w-5 mx-auto text-amber-600 mb-1" />
            <p className="text-lg font-bold">{lockedMaterials.length}</p>
            <p className="text-xs text-muted-foreground">Locked</p>
          </div>
        </div>

        {/* Recent Courses */}
        {enrolledCourses.length > 0 ? (
          <div className="space-y-2">
            <p className="text-sm font-medium">Continue Learning</p>
            {enrolledCourses.slice(0, 3).map((course) => {
              const materials = getMaterialsByCourse(course.id);
              const viewed = getCourseProgress(course.id);
              const progress = materials.length > 0 ? (viewed / materials.length) * 100 : 0;

              return (
                <div
                  key={course.id}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                  onClick={() => navigate("/study-materials")}
                >
                  <div className="p-2 rounded-lg bg-primary/10">
                    <BookOpen className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium line-clamp-1">{course.name}</p>
                    <div className="flex items-center gap-2">
                      <Progress value={progress} className="h-1 flex-1" />
                      <span className="text-xs text-muted-foreground">
                        {viewed}/{materials.length}
                      </span>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="shrink-0">
                    <PlayCircle className="h-4 w-4" />
                  </Button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-4">
            <BookOpen className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground mb-3">
              Start exploring study materials
            </p>
            <Button size="sm" onClick={() => navigate("/study-materials")}>
              Browse Courses
            </Button>
          </div>
        )}

        {/* Upgrade Prompt for Free Users */}
        {!hasFullAccess && lockedMaterials.length > 0 && (
          <div className="p-3 rounded-lg bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20">
            <div className="flex items-center gap-2 mb-2">
              <Lock className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">
                {lockedMaterials.length} materials locked
              </span>
            </div>
            <p className="text-xs text-muted-foreground mb-2">
              Upgrade to access all premium content
            </p>
            <Button size="sm" variant="default" onClick={() => navigate("/pricing")}>
              Upgrade Now
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
