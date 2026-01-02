import { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface RoleCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  gradient: "primary" | "secondary" | "accent" | "blue" | "orange";
  onClick?: () => void;
}

const gradientClasses = {
  primary: "from-[hsl(187,85%,53%)] to-[hsl(220,85%,60%)]",
  secondary: "from-[hsl(270,70%,60%)] to-[hsl(330,80%,60%)]",
  accent: "from-[hsl(330,80%,60%)] to-[hsl(25,95%,60%)]",
  blue: "from-[hsl(220,85%,60%)] to-[hsl(270,70%,60%)]",
  orange: "from-[hsl(25,95%,60%)] to-[hsl(45,95%,55%)]",
};

const glowClasses = {
  primary: "hover:shadow-[0_0_40px_hsl(187,85%,53%,0.3)]",
  secondary: "hover:shadow-[0_0_40px_hsl(270,70%,60%,0.3)]",
  accent: "hover:shadow-[0_0_40px_hsl(330,80%,60%,0.3)]",
  blue: "hover:shadow-[0_0_40px_hsl(220,85%,60%,0.3)]",
  orange: "hover:shadow-[0_0_40px_hsl(25,95%,60%,0.3)]",
};

export function RoleCard({ title, description, icon: Icon, gradient, onClick }: RoleCardProps) {
  return (
    <Card
      variant="interactive"
      onClick={onClick}
      className={cn(
        "group relative overflow-hidden p-6 cursor-pointer transition-all duration-500",
        glowClasses[gradient]
      )}
    >
      {/* Background gradient on hover */}
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 transition-opacity duration-500",
          gradientClasses[gradient]
        )}
      />

      {/* Icon container */}
      <div
        className={cn(
          "mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br transition-transform duration-500 group-hover:scale-110",
          gradientClasses[gradient]
        )}
      >
        <Icon className="h-6 w-6 text-primary-foreground" />
      </div>

      {/* Content */}
      <h3 className="mb-2 font-display text-lg font-semibold text-foreground group-hover:gradient-text transition-all duration-300">
        {title}
      </h3>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {description}
      </p>

      {/* Arrow indicator */}
      <div className="mt-4 flex items-center text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors">
        <span>Start Interview</span>
        <svg
          className="ml-2 h-4 w-4 transform transition-transform group-hover:translate-x-1"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M17 8l4 4m0 0l-4 4m4-4H3"
          />
        </svg>
      </div>
    </Card>
  );
}
