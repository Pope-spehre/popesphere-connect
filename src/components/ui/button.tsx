import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 font-semibold transition-[transform,background-color,color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 active:scale-[0.96]",
  {
    variants: {
      variant: {
        default: "rounded-xl bg-primary px-4 py-2.5 text-sm text-primary-foreground hover:bg-primary/90",
        ghost: "rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground",
        outline: "rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground hover:bg-muted",
        icon: "size-10 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground",
        create: "size-14 rounded-2xl bg-brand-gradient text-primary-foreground shadow-brand hover:scale-105",
        chip: "rounded-full bg-muted px-4 py-2 text-xs text-muted-foreground data-[active=true]:bg-foreground data-[active=true]:text-background",
      },
      size: {
        default: "h-10",
        sm: "h-9",
        lg: "h-11",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants> & { asChild?: boolean };

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ className, variant, size, asChild, ...props }, ref) {
  const Comp = asChild ? Slot : "button";
  return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
});
