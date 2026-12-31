import React, { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: "default" | "narrow" | "wide";
}

export function Container({ className, size = "default", children, ...props }: ContainerProps) {
  const sizeStyles = {
    narrow: "max-w-3xl",
    default: "max-w-[72rem]",
    wide: "max-w-[78rem]",
  };

  return (
    <div className={cn("mx-auto w-full px-5 sm:px-8", sizeStyles[size], className)} {...props}>
      {children}
    </div>
  );
}
