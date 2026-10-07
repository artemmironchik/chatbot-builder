import type { ComponentProps, ReactElement } from "react";

import { cn } from "~/lib/cn";

export function Table({
  className,
  ...props
}: ComponentProps<"table">): ReactElement {
  return (
    <div
      className="relative w-full overflow-x-auto"
      data-slot="table-container"
    >
      <table
        className={cn(
          // Layout & Size
          "w-full",
          // Typography
          "text-sm",
          // Data variants
          "in-data-[slot=frame]:border-separate in-data-[slot=frame]:border-spacing-0",
          // Layout & Size
          "caption-bottom",
          className
        )}
        data-slot="table"
        {...props}
      />
    </div>
  );
}

export function TableHeader({
  className,
  ...props
}: ComponentProps<"thead">): ReactElement {
  return (
    <thead
      className={cn(
        // Data variants
        "in-data-[slot=frame]:**:[th]:h-9 in-data-[slot=frame]:*:[tr]:border-none",
        "in-data-[slot=frame]:*:[tr]:hover:bg-transparent",
        // Child selectors
        "[&_tr]:border-b",
        className
      )}
      data-slot="table-header"
      {...props}
    />
  );
}

export function TableBody({
  className,
  ...props
}: ComponentProps<"tbody">): ReactElement {
  return (
    <tbody
      className={cn(
        // Layout & Size
        "relative",
        // Pseudo-elements
        "surface-glow before:pointer-events-none before:absolute before:inset-px",
        "not-in-data-[slot=frame]:before:hidden before:rounded-inset-xl",
        // Data variants
        "in-data-[slot=frame]:rounded-xl in-data-[slot=frame]:shadow-xs",
        "in-data-[slot=frame]:*:[tr]:border-0 in-data-[slot=frame]:*:[tr]:*:[td]:border-b",
        "in-data-[slot=frame]:*:[tr]:*:[td]:bg-background",
        "in-data-[slot=frame]:*:[tr]:*:[td]:bg-clip-padding",
        "in-data-[slot=frame]:*:[tr]:first:*:[td]:first:rounded-ss-xl",
        "in-data-[slot=frame]:*:[tr]:*:[td]:first:border-s",
        "in-data-[slot=frame]:*:[tr]:first:*:[td]:border-t",
        "in-data-[slot=frame]:*:[tr]:last:*:[td]:last:rounded-ee-xl",
        "in-data-[slot=frame]:*:[tr]:*:[td]:last:border-e",
        "in-data-[slot=frame]:*:[tr]:first:*:[td]:last:rounded-se-xl",
        "in-data-[slot=frame]:*:[tr]:last:*:[td]:first:rounded-es-xl",
        "in-data-[slot=frame]:*:[tr]:hover:*:[td]:bg-transparent",
        "in-data-[slot=frame]:*:[tr]:data-[state=selected]:*:[td]:bg-muted/70",
        // Child selectors
        "[&_tr:last-child]:border-0",
        className
      )}
      data-slot="table-body"
      {...props}
    />
  );
}

export function TableFooter({
  className,
  ...props
}: ComponentProps<"tfoot">): ReactElement {
  return (
    <tfoot
      className={cn(
        // Shape & Border
        "border-t bg-muted/70",
        // Typography
        "font-medium",
        // Data variants
        "in-data-[slot=frame]:border-none in-data-[slot=frame]:bg-transparent",
        "in-data-[slot=frame]:*:[tr]:hover:bg-transparent",
        // Child selectors
        "[&>tr]:last:border-b-0",
        className
      )}
      data-slot="table-footer"
      {...props}
    />
  );
}

export function TableRow({
  className,
  ...props
}: ComponentProps<"tr">): ReactElement {
  return (
    <tr
      className={cn(
        // Shape & Border
        "border-b",
        // Transitions
        "transition-colors",
        // Hover state
        "hover:bg-muted/70",
        // Checked state
        "data-[state=selected]:bg-muted/70",
        // Data variants
        "in-data-[slot=frame]:hover:bg-transparent",
        "in-data-[slot=frame]:data-[state=selected]:bg-transparent",
        className
      )}
      data-slot="table-row"
      {...props}
    />
  );
}

export function TableHead({
  className,
  ...props
}: ComponentProps<"th">): ReactElement {
  return (
    <th
      className={cn(
        // Layout & Size
        "h-10 px-2 has-[[role=checkbox]]:w-px has-[[role=checkbox]]:pe-0",
        // Typography
        "whitespace-nowrap text-left align-middle font-medium text-muted-foreground leading-none",
        className
      )}
      data-slot="table-head"
      {...props}
    />
  );
}

export function TableCell({
  className,
  ...props
}: ComponentProps<"td">): ReactElement {
  return (
    <td
      className={cn(
        // Layout & Size
        "p-2 has-[[role=checkbox]]:pe-0",
        // Typography
        "whitespace-nowrap align-middle leading-none",
        // Data variants
        "in-data-[slot=frame]:first:p-inset-2",
        "in-data-[slot=frame]:last:p-inset-2",
        className
      )}
      data-slot="table-cell"
      {...props}
    />
  );
}

export function TableCaption({
  className,
  ...props
}: ComponentProps<"caption">): ReactElement {
  return (
    <caption
      className={cn(
        "in-data-[slot=frame]:my-4 mt-4 text-muted-foreground text-sm",
        className
      )}
      data-slot="table-caption"
      {...props}
    />
  );
}
