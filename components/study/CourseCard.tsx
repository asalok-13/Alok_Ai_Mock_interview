import { ChevronRight, BookOpen, Code, Terminal, Network, HelpCircle, Newspaper, Calendar, Building, Brain, Lightbulb, MessageSquare, Puzzle, FileText, Calculator, Plus, BarChart, Clock, Languages, Pen, Mic, LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

const iconMap: Record<string, LucideIcon> = {
  BookOpen, Code, Terminal, Network, HelpCircle, Newspaper, Calendar, Building, 
  Brain, Lightbulb, MessageSquare, Puzzle, FileText, Calculator, Plus, BarChart, 
  Clock, Languages, Pen, Mic
};

interface CourseCardProps {
  id: string;
  name: string;
  description: string;
  icon: string;
  materialsCount: number;
  viewedCount: number;
  onClick: () => void;
}

export function CourseCard({
  name,
  description,
  icon,
  materialsCount,
  viewedCount,
  onClick,
}: CourseCardProps) {
  const progress = materialsCount > 0 ? (viewedCount / materialsCount) * 100 : 0;
  
  // Get the icon component dynamically
  const IconComponent = iconMap[icon] || BookOpen;

  return (
    <Card
      className="cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-[1.02] group"
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
            <IconComponent className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold text-sm line-clamp-1">{name}</h3>
              <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 group-hover:translate-x-1 transition-transform" />
            </div>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{description}</p>
            
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{materialsCount} materials</span>
                <Badge variant="secondary" className={cn(
                  "text-xs py-0",
                  progress === 100 && "bg-green-500/10 text-green-600"
                )}>
                  {viewedCount}/{materialsCount} viewed
                </Badge>
              </div>
              <Progress value={progress} className="h-1.5" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
