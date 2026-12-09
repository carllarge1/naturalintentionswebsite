import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "group/btn inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium tracking-[0.01em] transition-[background-color,color,box-shadow,transform,border-color] duration-300 ease-out active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-dark focus-visible:ring-offset-2 focus-visible:ring-offset-cream disabled:pointer-events-none disabled:opacity-50 cursor-pointer [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:translate-x-0.5",
  {
    variants: {
      variant: {
        primary:
          "bg-forest text-cream shadow-[0_10px_26px_-10px_rgba(34,43,28,0.55)] hover:bg-forest-deep hover:shadow-[0_14px_34px_-10px_rgba(34,43,28,0.6)]",
        secondary:
          "bg-beige text-forest hover:bg-beige-dark shadow-[0_2px_10px_-2px_rgba(122,95,67,0.22)]",
        outline:
          "border border-forest/25 text-forest hover:border-forest/60 hover:bg-sage/10",
        ghost: "text-forest hover:bg-sage/10",
        light:
          "bg-cream text-forest shadow-[0_10px_26px_-10px_rgba(0,0,0,0.4)] hover:bg-white",
        link: "text-sage-dark underline-offset-4 hover:underline rounded-none px-0",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-11 px-6 text-sm",
        lg: "h-13 px-8 text-[0.95rem]",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";
