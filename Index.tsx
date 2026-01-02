import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import {
  Sparkles,
  Mic,
  Brain,
  BarChart3,
  Users,
  ArrowRight,
  Play,
  Code2,
  Database,
  LineChart,
  Table2,
  Cpu,
} from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "AI-Powered Questions",
    description: "Dynamic questions tailored to your skill level and role",
  },
  {
    icon: Mic,
    title: "Voice Interaction",
    description: "Natural speech-to-text and text-to-speech capabilities",
  },
  {
    icon: BarChart3,
    title: "Performance Analytics",
    description: "Track your progress with detailed interview analytics",
  },
  {
    icon: Users,
    title: "8 Technical Roles",
    description: "Practice for Excel, Python, ML, SQL, Power BI & more",
  },
];

const allRoles = [
  { name: "Excel", icon: Table2 },
  { name: "Python", icon: Code2 },
  { name: "Machine Learning", icon: Brain },
  { name: "MySQL", icon: Database },
  { name: "SQL", icon: Database },
  { name: "Power BI", icon: BarChart3 },
  { name: "Data Science", icon: LineChart },
  { name: "ML Engineering", icon: Cpu },
];

export default function Index() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-gradient-to-r from-primary/20 to-secondary/20 rounded-full blur-3xl animate-pulse-glow" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-gradient-to-r from-secondary/20 to-accent/20 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: "1s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-accent/10 to-primary/10 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: "2s" }} />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-primary">
            <Sparkles className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-display text-xl font-bold gradient-text">Alok_AI_Dashboard</span>
        </div>
        <div className="flex items-center gap-4">
          {user ? (
            <Button variant="gradient" onClick={() => navigate("/dashboard")}>
              Go to Dashboard
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <>
              <Button variant="ghost" onClick={() => navigate("/auth")}>
                Sign In
              </Button>
              <Button variant="gradient" onClick={() => navigate("/auth")}>
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 px-8 pt-20 pb-32">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8">
            <Sparkles className="h-4 w-4 text-primary animate-pulse-glow" />
            <span className="text-sm font-medium text-primary">AI-Powered Interview Practice</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold font-display mb-6 leading-tight">
            Welcome to
            <br />
            <span className="gradient-text">Alok's AI Dashboard</span>
          </h1>

          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            Master your technical interviews with our AI interviewer featuring 3D avatar, 
            real-time voice interaction, and personalized feedback for 8 technical roles.
          </p>

          <div className="flex items-center justify-center gap-4 mb-16">
            <Button variant="gradient" size="xl" onClick={() => navigate(user ? "/dashboard" : "/auth")}>
              {user ? "Go to Dashboard" : "Start Free Trial"}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button variant="glass" size="xl">
              <Play className="mr-2 h-5 w-5" />
              Watch Demo
            </Button>
          </div>

          {/* ALL Role badges - showing all 8 */}
          <div className="flex items-center justify-center gap-3 flex-wrap">
            {allRoles.map((role) => (
              <div
                key={role.name}
                className="flex items-center gap-2 px-4 py-2 rounded-full glass-card hover:border-primary/50 transition-colors cursor-pointer"
              >
                <role.icon className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">{role.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 px-8 py-20 bg-gradient-to-b from-transparent to-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold font-display mb-4">
              Everything You Need to <span className="gradient-text">Succeed</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Our comprehensive platform provides all the tools for effective interview preparation
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="group p-6 rounded-2xl glass-card hover:border-primary/50 transition-all duration-500 hover:-translate-y-1"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl gradient-primary group-hover:scale-110 transition-transform duration-500">
                  <feature.icon className="h-6 w-6 text-primary-foreground" />
                </div>
                <h3 className="text-lg font-semibold font-display mb-2 group-hover:gradient-text transition-all duration-300">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 px-8 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <div className="p-12 rounded-3xl gradient-hero relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-background/80 to-background/60 backdrop-blur-sm" />
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-bold font-display mb-4 text-foreground">
                Ready to Ace Your Interview?
              </h2>
              <p className="text-lg text-foreground/80 mb-8 max-w-xl mx-auto">
                Join thousands of developers who have improved their interview skills with Alok's AI Dashboard
              </p>
              <Button
                variant="glass"
                size="xl"
                className="bg-background/20 border-foreground/20 hover:bg-background/30"
                onClick={() => navigate(user ? "/dashboard" : "/auth")}
              >
                {user ? "Go to Dashboard" : "Get Started for Free"}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 px-8 py-8 border-t border-border">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary">
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-display font-semibold gradient-text">Alok_AI_Dashboard</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2024 Alok's AI Dashboard. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
