"use client";

import { Field as _FieldPrimitive } from "@base-ui/react/field";
import { cva, type VariantProps } from "class-variance-authority";
import type { ReactElement } from "react";
import { type ComponentProps, Fragment, type ReactNode } from "react";

import { Separator } from "~/ui/separator";

import { cn } from "~/lib/cn";

export function FieldSet({
  className,
  ...props
}: ComponentProps<"fieldset">): ReactElement {
  return (
    <fieldset
      className={cn(
        "flex flex-col gap-4 has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3",
        className
      )}
      data-slot="field-set"
      {...props}
    />
  );
}

export function FieldLegend({
  className,
  variant = "legend",
  ...props
}: ComponentProps<"legend"> & {
  variant?: "legend" | "label";
}): ReactElement {
  return (
    <legend
      className={cn(
        "mb-1.5 font-medium data-[variant=label]:text-sm data-[variant=legend]:text-base",
        className
      )}
      data-slot="field-legend"
      data-variant={variant}
      {...props}
    />
  );
}

export function FieldGroup({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        "group/field-group @container/field-group flex w-full flex-col gap-5",
        "data-[slot=checkbox-group]:gap-3 *:data-[slot=field-group]:gap-4",
        className
      )}
      data-slot="field-group"
      {...props}
    />
  );
}

const fieldVariants = cva("group/field flex w-full gap-2", {
  defaultVariants: {
    orientation: "vertical",
  },
  variants: {
    orientation: {
      horizontal: cn(
        "flex-row items-center",
        "has-[>[data-slot=field-content]]:items-start",
        "*:data-[slot=field-label]:flex-auto",
        "has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px"
      ),
      responsive: cn(
        "flex-col *:w-full [&>.sr-only]:w-auto",
        "@md/field-group:flex-row @md/field-group:items-center",
        "@md/field-group:*:w-auto",
        "@md/field-group:has-[>[data-slot=field-content]]:items-start",
        "@md/field-group:*:data-[slot=field-label]:flex-auto",
        "@md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px"
      ),
      vertical: "flex-col *:w-full [&>.sr-only]:w-auto",
    },
  },
});

export function Field({
  className,
  orientation = "vertical",
  ...props
}: _FieldPrimitive.Root.Props &
  VariantProps<typeof fieldVariants>): ReactElement {
  return (
    <_FieldPrimitive.Root
      className={cn(fieldVariants({ orientation }), className)}
      data-orientation={orientation}
      data-slot="field"
      {...props}
    />
  );
}

export function FieldContent({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        "group/field-content flex flex-1 flex-col gap-0.5 leading-snug",
        className
      )}
      data-slot="field-content"
      {...props}
    />
  );
}

export function FieldTitle({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        "flex w-fit items-center gap-2 font-medium text-sm leading-snug",
        "group-data-[disabled=true]/field:opacity-disabled",
        className
      )}
      data-slot="field-title"
      {...props}
    />
  );
}

export function FieldSeparator({
  children,
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        "relative -my-2 h-5 text-sm group-data-[variant=outline]/field-group:-mb-2",
        className
      )}
      data-content={!!children}
      data-slot="field-separator"
      {...props}
    >
      <Separator className="absolute inset-0 top-1/2" />
      {children && (
        <span
          className="relative mx-auto block w-fit bg-background px-2 text-muted-foreground"
          data-slot="field-separator-content"
        >
          {children}
        </span>
      )}
    </div>
  );
}

export function FieldRequiredMarker({
  className,
}: {
  className?: string;
}): ReactElement {
  return (
    <span aria-hidden="true" className={cn("text-destructive", className)}>
      {" *"}
    </span>
  );
}

export function FieldLabel({
  className,
  ...props
}: _FieldPrimitive.Label.Props): ReactElement {
  return (
    <_FieldPrimitive.Label
      className={cn(
        // Layout & Size
        "group/field-label peer/field-label flex w-fit gap-2 leading-snug",
        // Typography
        "font-medium text-base/5.5 text-foreground",
        // Disabled state
        "data-disabled:disabled-state",
        // Child field support
        "has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col",
        "has-[>[data-slot=field]]:rounded-lg has-[>[data-slot=field]]:border",
        "has-data-checked:border-primary/30 has-data-checked:bg-primary/5",
        "*:data-[slot=field]:p-2.5",
        // Responsive
        "sm:text-sm/5",
        className
      )}
      data-slot="field-label"
      {...props}
    />
  );
}

export function FieldItem({
  className,
  ...props
}: _FieldPrimitive.Item.Props): ReactElement {
  return (
    <_FieldPrimitive.Item
      className={cn("flex", className)}
      data-slot="field-item"
      {...props}
    />
  );
}

export function FieldDescription({
  className,
  ...props
}: _FieldPrimitive.Description.Props): ReactElement {
  return (
    <_FieldPrimitive.Description
      className={cn("text-muted-foreground text-xs", className)}
      data-slot="field-description"
      {...props}
    />
  );
}

export function FieldError({
  className,
  children,
  errors,
  ...props
}: Omit<ComponentProps<"p">, "children"> & {
  errors?: Array<{ message?: string } | undefined>;
  children?: ReactNode;
}): ReactElement {
  let content: ReactNode = null;
  if (children) {
    content = children;
  } else if (errors?.length) {
    const uniqueErrors = [
      ...new Map(errors.map((error) => [error?.message, error])).values(),
    ];

    content =
      uniqueErrors.length === 1 ? (
        uniqueErrors[0]?.message
      ) : (
        <ul className="ml-4 flex list-disc flex-col gap-1">
          {uniqueErrors.map(
            (error, index) =>
              error?.message && <li key={index}>{error.message}</li>
          )}
        </ul>
      );
  }

  if (!content) return <Fragment />;

  return (
    <p
      className={cn("font-normal text-destructive text-sm", className)}
      data-slot="field-error"
      role="alert"
      {...props}
    >
      {content}
    </p>
  );
}

export const FieldControl: typeof _FieldPrimitive.Control =
  _FieldPrimitive.Control;
export const FieldValidity: typeof _FieldPrimitive.Validity =
  _FieldPrimitive.Validity;
export const FieldPrimitive = _FieldPrimitive;
