import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-primary",
        className
      )}
      aria-hidden="true"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 64 64"
        fill="none"
        className="text-primary-foreground"
      >
        <path
          d="M14 48V18c0-2.4 2.8-3.8 4.6-2.3L32 27.5l13.4-11.8c1.8-1.5 4.6-.1 4.6 2.3v30"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M32 28v20"
          stroke="currentColor"
          strokeWidth="4.5"
          strokeLinecap="round"
          opacity="0.72"
        />
      </svg>
    </div>
  );
}
