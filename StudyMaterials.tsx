import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen, Code, Newspaper, Brain, Calculator, Languages, Search, Filter } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { CourseCard } from "@/components/study/CourseCard";
import { PDFCard } from "@/components/study/PDFCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useStudyMaterials } from "@/hooks/useStudyMaterials";
import { useSubscription } from "@/hooks/useSubscription";
import { toast } from "sonner";

const categoryIcons: Record<string, React.ReactNode> = {
  "Software Developer": <Code className="h-5 w-5" />,
  "Current Affairs": <Newspaper className="h-5 w-5" />,
  "Reasoning": <Brain className="h-5 w-5" />,
  "Aptitude": <Calculator className="h-5 w-5" />,
  "Communication & English": <Languages className="h-5 w-5" />,
};

export default function StudyMaterials() {
  const navigate = useNavigate();
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const {
    courses,
    materials,
    loading,
    getCoursesByCategory,
    getMaterialsByCourse,
    getCourseProgress,
    isDownloaded,
    trackDownload,
    updateProgress,
  } = useStudyMaterials();

  const { currentPlan } = useSubscription();
  const hasFullAccess = currentPlan !== "free";

  const coursesByCategory = getCoursesByCategory();
  const categories = Object.keys(coursesByCategory);

  const filteredCourses = courses.filter((course) => {
    const matchesSearch = course.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === "all" || course.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const selectedCourseData = courses.find((c) => c.id === selectedCourse);
  const courseMaterials = selectedCourse ? getMaterialsByCourse(selectedCourse) : [];

  const handlePreview = (materialId: string, title: string) => {
    // Preview is now handled by PDFCard component directly
    console.log("Preview opened for:", title);
  };

  const handleDownload = async (materialId: string, isPremium: boolean, title: string) => {
    if (isPremium && !hasFullAccess) {
      toast.error("Premium content", {
        description: "Upgrade your plan to download this material",
        action: {
          label: "Upgrade",
          onClick: () => navigate("/pricing"),
        },
      });
      return;
    }

    await trackDownload(materialId);
    
    // Update course progress
    if (selectedCourse) {
      const currentProgress = getCourseProgress(selectedCourse);
      const totalViewed = Math.min(currentProgress + 1, courseMaterials.length);
      await updateProgress(selectedCourse, totalViewed);
    }

    toast.success("Download started", {
      description: `${title} is being downloaded`,
    });
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {selectedCourse && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedCourse(null)}
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
            )}
            <div>
              <h1 className="text-2xl font-bold">
                {selectedCourseData ? selectedCourseData.name : "Study Materials"}
              </h1>
              <p className="text-muted-foreground">
                {selectedCourseData
                  ? selectedCourseData.description
                  : "Access comprehensive learning resources"}
              </p>
            </div>
          </div>
          {!hasFullAccess && (
            <Badge variant="secondary" className="bg-amber-500/10 text-amber-600 self-start">
              Free Plan - Limited Access
            </Badge>
          )}
        </div>

        {!selectedCourse ? (
          <>
            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search courses..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Category Tabs */}
            <Tabs value={activeCategory} onValueChange={setActiveCategory}>
              <TabsList className="flex flex-wrap h-auto gap-2 bg-transparent p-0">
                <TabsTrigger
                  value="all"
                  className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                >
                  <BookOpen className="h-4 w-4 mr-2" />
                  All Courses
                </TabsTrigger>
                {categories.map((category) => (
                  <TabsTrigger
                    key={category}
                    value={category}
                    className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                  >
                    {categoryIcons[category]}
                    <span className="ml-2">{category}</span>
                  </TabsTrigger>
                ))}
              </TabsList>

              <TabsContent value={activeCategory} className="mt-6">
                {activeCategory === "all" ? (
                  <div className="space-y-8">
                    {categories.map((category) => (
                      <div key={category}>
                        <div className="flex items-center gap-2 mb-4">
                          {categoryIcons[category]}
                          <h2 className="text-lg font-semibold">{category}</h2>
                          <Badge variant="secondary">
                            {coursesByCategory[category].length} courses
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {coursesByCategory[category]
                            .filter((c) =>
                              c.name.toLowerCase().includes(searchQuery.toLowerCase())
                            )
                            .map((course) => (
                              <CourseCard
                                key={course.id}
                                id={course.id}
                                name={course.name}
                                description={course.description || ""}
                                icon={course.icon}
                                materialsCount={getMaterialsByCourse(course.id).length}
                                viewedCount={getCourseProgress(course.id)}
                                onClick={() => setSelectedCourse(course.id)}
                              />
                            ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredCourses.map((course) => (
                      <CourseCard
                        key={course.id}
                        id={course.id}
                        name={course.name}
                        description={course.description || ""}
                        icon={course.icon}
                        materialsCount={getMaterialsByCourse(course.id).length}
                        viewedCount={getCourseProgress(course.id)}
                        onClick={() => setSelectedCourse(course.id)}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </>
        ) : (
          /* Course Materials View */
          <div className="space-y-6">
            {/* Course Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold">{courseMaterials.length}</p>
                  <p className="text-xs text-muted-foreground">Total Materials</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold">{getCourseProgress(selectedCourse)}</p>
                  <p className="text-xs text-muted-foreground">Viewed</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold">
                    {courseMaterials.filter((m) => isDownloaded(m.id)).length}
                  </p>
                  <p className="text-xs text-muted-foreground">Downloaded</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold">
                    {courseMaterials.filter((m) => m.is_premium && !hasFullAccess).length}
                  </p>
                  <p className="text-xs text-muted-foreground">Locked</p>
                </CardContent>
              </Card>
            </div>

            {/* Materials Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {courseMaterials.map((material) => (
                <PDFCard
                  key={material.id}
                  id={material.id}
                  title={material.title}
                  topic={material.topic}
                  fileSize={material.file_size_bytes}
                  pageCount={material.page_count}
                  isPremium={material.is_premium}
                  hasAccess={hasFullAccess}
                  isDownloaded={isDownloaded(material.id)}
                  onPreview={() => handlePreview(material.id, material.title)}
                  onDownload={() => handleDownload(material.id, material.is_premium, material.title)}
                />
              ))}
            </div>

            {courseMaterials.length === 0 && (
              <Card className="p-8 text-center">
                <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-semibold mb-2">No materials yet</h3>
                <p className="text-muted-foreground">
                  Materials for this course are being prepared.
                </p>
              </Card>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
