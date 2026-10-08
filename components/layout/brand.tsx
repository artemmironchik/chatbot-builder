import { cn } from "~/lib/cn";

export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        aria-hidden="true"
        className="size-7 shrink-0 text-primary"
        fill="none"
        viewBox="0 0 64 64"
      >
        <path
          d="M22 10C13 10 6 17 6 26v12c0 9 7 16 16 16h4l-6 9 19-9h5c9 0 16-7 16-16V26c0-9-7-16-16-16-4 0-8 2-11 5-3-3-7-5-11-5Z"
          fill="currentColor"
        />
        <path
          className="stroke-primary-foreground"
          d="M23 29v9m10-15v21m10-15v9"
          strokeLinecap="round"
          strokeWidth="5"
        />
      </svg>
      <span className="font-semibold tracking-tight">askumo</span>
    </span>
  );
}
