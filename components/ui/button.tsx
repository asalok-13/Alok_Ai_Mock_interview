import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-border bg-transparent hover:bg-muted hover:text-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-muted hover:text-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        gradient: "bg-gradient-to-r from-[hsl(187,85%,53%)] to-[hsl(270,70%,60%)] text-primary-foreground hover:opacity-90 hover:shadow-lg hover:shadow-[hsl(187,85%,53%,0.3)]",
        "gradient-secondary": "bg-gradient-to-r from-[hsl(270,70%,60%)] to-[hsl(330,80%,60%)] text-secondary-foreground hover:opacity-90 hover:shadow-lg hover:shadow-[hsl(270,70%,60%,0.3)]",
        "gradient-accent": "bg-gradient-to-r from-[hsl(330,80%,60%)] to-[hsl(25,95%,60%)] text-accent-foreground hover:opacity-90 hover:shadow-lg hover:shadow-[hsl(330,80%,60%,0.3)]",
        glass: "bg-[hsl(222,47%,10%,0.8)] backdrop-blur-xl border border-[hsl(222,30%,25%,0.4)] text-foreground hover:bg-[hsl(222,47%,15%,0.8)]",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-12 rounded-lg px-8 text-base",
        xl: "h-14 rounded-xl px-10 text-lg",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
