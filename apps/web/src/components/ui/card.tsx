import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[12px] border border-border bg-surface p-5 transition-colors duration-150 sm:p-6",
        className
      )}
      {...props}
    />
  );
}
