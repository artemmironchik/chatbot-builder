import type { PropsWithChildren } from "react";
export function PageHeading({
  title,
  description,
  children,
}: { title: string; description: string } & PropsWithChildren) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading font-semibold text-3xl tracking-tight">
          {title}
        </h1>
        <p className="max-w-2xl text-muted-foreground text-sm leading-6">
          {description}
        </p>
      </div>
      {children}
    </header>
  );
}
