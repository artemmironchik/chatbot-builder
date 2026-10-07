"use client";

import { Questionnaire as _QuestionnairePrimitive } from "@shadcn/react/questionnaire";
import { CheckIcon } from "lucide-react";
import type { ComponentProps, ReactElement } from "react";

import { Button, type ButtonProps } from "~/ui/button";
import {
  inputShellBase,
  inputShellHeight,
  inputShellState,
} from "~/ui/config/input-shell";
import { inputInnerClass } from "~/ui/input";

import { cn } from "~/lib/cn";

export function Questionnaire({
  className,
  ...props
}: ComponentProps<typeof _QuestionnairePrimitive.Root>): ReactElement {
  return (
    <_QuestionnairePrimitive.Root
      className={cn("flex w-full min-w-0 flex-col gap-4", className)}
      data-slot="questionnaire"
      {...props}
    />
  );
}

export function QuestionnaireProgress({
  className,
  ...props
}: ComponentProps<typeof _QuestionnairePrimitive.Progress>): ReactElement {
  return (
    <_QuestionnairePrimitive.Progress
      className={cn(
        // Layout & Size
        "min-h-[1lh] w-fit min-w-[14ch]",
        // Typography
        "font-medium text-muted-foreground text-xs tabular-nums",
        className
      )}
      data-slot="questionnaire-progress"
      {...props}
    />
  );
}

export function QuestionnaireItem({
  className,
  ...props
}: ComponentProps<typeof _QuestionnairePrimitive.Item>): ReactElement {
  return (
    <_QuestionnairePrimitive.Item
      className={cn(
        "flex min-w-0 flex-col gap-4 border-0 p-0 outline-none",
        className
      )}
      data-slot="questionnaire-item"
      {...props}
    />
  );
}

export function QuestionnaireTitle({
  className,
  ...props
}: ComponentProps<typeof _QuestionnairePrimitive.Title>): ReactElement {
  return (
    <_QuestionnairePrimitive.Title
      className={cn(
        // Typography
        "text-pretty font-heading font-medium text-base leading-snug",
        // Compound selectors
        "[&:not(:has(~[data-slot=questionnaire-description]))]:mb-4",
        className
      )}
      data-slot="questionnaire-title"
      {...props}
    />
  );
}

export function QuestionnaireDescription({
  className,
  ...props
}: ComponentProps<typeof _QuestionnairePrimitive.Description>): ReactElement {
  return (
    <_QuestionnairePrimitive.Description
      className={cn("text-pretty text-muted-foreground text-sm", className)}
      data-slot="questionnaire-description"
      {...props}
    />
  );
}

export function QuestionnaireChoices({
  className,
  ...props
}: ComponentProps<typeof _QuestionnairePrimitive.Choices>): ReactElement {
  return (
    <_QuestionnairePrimitive.Choices
      className={cn(
        "group/questionnaire-choices grid min-w-0 gap-2",
        className
      )}
      data-slot="questionnaire-choices"
      {...props}
    />
  );
}

export function QuestionnaireChoice({
  children,
  className,
  ...props
}: ComponentProps<typeof _QuestionnairePrimitive.Choice>): ReactElement {
  return (
    <_QuestionnairePrimitive.Choice
      className={cn(
        // Layout & Size
        "group/questionnaire-choice relative flex min-h-11 items-start gap-2.5 px-3 py-2.5",
        // Shape & Border
        "rounded-lg border border-input bg-transparent",
        // Typography
        "text-start text-sm",
        // Transitions
        "cursor-pointer select-none outline-none transition-colors",
        // State — selected rows use the same tint token as `~/ui/toggle`'s
        // pressed state, so "chosen" reads consistently across the system.
        "hover:bg-surface-tint",
        "has-[>input:focus-visible]:focus-ring has-[>input:focus-visible]:border-ring",
        "data-invalid:error-state",
        "data-checked:border-primary/40 data-checked:bg-surface-tint-strong",
        "data-disabled:disabled-state data-disabled:cursor-not-allowed",
        // Theme
        "not-dark:bg-clip-padding",
        className
      )}
      data-slot="questionnaire-choice"
      {...props}
    >
      <_QuestionnairePrimitive.ChoiceInput
        className="absolute inset-0 z-10 size-full cursor-pointer opacity-0"
        data-slot="questionnaire-choice-input"
      />
      <span
        aria-hidden="true"
        className={cn(
          // Layout & Size
          "pointer-events-none relative flex size-4 shrink-0 translate-y-[--spacing(0.45)] items-center justify-center",
          // Shape & Border — matches `~/ui/checkbox`'s indicator chrome so the
          // questionnaire's choices read as the same control family.
          "rounded-xs border border-input bg-background shadow-xs",
          // State
          "group-has-data-[slot=questionnaire-choice-description]/questionnaire-choice:translate-y-0.5",
          "group-data-[type=radio]/questionnaire-choice:rounded-full",
          "group-data-checked/questionnaire-choice:border-primary group-data-checked/questionnaire-choice:bg-primary group-data-checked/questionnaire-choice:text-primary-foreground",
          "group-data-checked/questionnaire-choice:shadow-none",
          // Theme
          "not-dark:bg-clip-padding"
        )}
        data-slot="questionnaire-choice-indicator"
      >
        <span
          className={cn(
            // Layout & Size
            "hidden size-2",
            // Shape & Border
            "rounded-full bg-primary-foreground",
            // State
            "group-data-[type=checkbox]/questionnaire-choice:hidden",
            "group-data-checked/questionnaire-choice:block"
          )}
          data-slot="questionnaire-choice-indicator-dot"
        />
        <CheckIcon
          className={cn(
            // Layout & Size
            "hidden size-3.5",
            // State
            "group-data-[type=radio]/questionnaire-choice:hidden",
            "group-data-checked/questionnaire-choice:block"
          )}
          data-slot="questionnaire-choice-indicator-check"
        />
      </span>
      <_QuestionnairePrimitive.ChoiceLabel
        className="flex min-w-0 flex-1 flex-col gap-0.5 leading-snug"
        data-slot="questionnaire-choice-label"
      >
        {children}
      </_QuestionnairePrimitive.ChoiceLabel>
      <_QuestionnairePrimitive.ChoiceShortcut
        className={cn(
          // Layout & Size
          "pointer-events-none ms-auto hidden size-5 shrink-0 translate-y-[--spacing(0.45)] items-center justify-center",
          // Shape & Border — mirrors `~/ui/kbd` (no border, muted fill) so
          // shortcut hints look the same wherever they appear.
          "rounded bg-muted",
          // Typography
          "font-medium font-sans text-2xs text-muted-foreground leading-none",
          // State
          "group-has-data-[slot=questionnaire-choice-description]/questionnaire-choice:translate-y-0.5",
          "group-data-[shortcut]/questionnaire-choice:inline-flex"
        )}
        data-slot="questionnaire-choice-shortcut"
      />
    </_QuestionnairePrimitive.Choice>
  );
}

export function QuestionnaireChoiceDescription({
  className,
  ...props
}: ComponentProps<"span">): ReactElement {
  return (
    <span
      className={cn("text-muted-foreground", className)}
      data-slot="questionnaire-choice-description"
      {...props}
    />
  );
}

// Mirrors `Input`'s shell-span + inner-input split so the questionnaire's field
// picks up the same chrome, height tier and focus/invalid states as every other
// form control — the primitive renders the `<input>`, so the shell wraps it.
export function QuestionnaireInput({
  className,
  ...props
}: ComponentProps<typeof _QuestionnairePrimitive.Input>): ReactElement {
  return (
    <div
      className={cn(
        "group/questionnaire-input relative w-full min-w-0",
        inputShellBase,
        inputShellState,
        inputShellHeight("default")
      )}
      data-slot="questionnaire-input-wrapper"
    >
      <_QuestionnairePrimitive.Input
        className={cn(inputInnerClass(), className)}
        data-slot="questionnaire-input"
        {...props}
      />
    </div>
  );
}

export function QuestionnaireError({
  className,
  ...props
}: ComponentProps<typeof _QuestionnairePrimitive.Error>): ReactElement {
  return (
    <_QuestionnairePrimitive.Error
      className={cn("mt-2 text-destructive text-sm", className)}
      data-slot="questionnaire-error"
      {...props}
    />
  );
}

export function QuestionnaireActions({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        // Layout & Size
        "grid w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2",
        className
      )}
      data-slot="questionnaire-actions"
      {...props}
    />
  );
}

export function QuestionnairePrevious({
  children,
  className,
  size = "default",
  variant = "outline",
  ...props
}: ComponentProps<typeof _QuestionnairePrimitive.Previous> &
  Pick<ButtonProps, "size" | "variant">): ReactElement {
  return (
    <_QuestionnairePrimitive.Previous
      className={cn("col-start-1 row-start-1 justify-self-start", className)}
      data-slot="questionnaire-previous"
      render={<Button size={size} variant={variant} />}
      {...props}
    >
      {children ?? "Previous"}
    </_QuestionnairePrimitive.Previous>
  );
}

export function QuestionnaireSkip({
  children,
  className,
  size = "default",
  variant = "outline",
  ...props
}: ComponentProps<typeof _QuestionnairePrimitive.Skip> &
  Pick<ButtonProps, "size" | "variant">): ReactElement {
  return (
    <_QuestionnairePrimitive.Skip
      className={cn("col-start-2 row-start-1 justify-self-end", className)}
      data-slot="questionnaire-skip"
      render={<Button size={size} variant={variant} />}
      {...props}
    >
      {children ?? "Skip"}
    </_QuestionnairePrimitive.Skip>
  );
}

export function QuestionnaireNext({
  children,
  className,
  size = "default",
  variant = "default",
  ...props
}: ComponentProps<typeof _QuestionnairePrimitive.Next> &
  Pick<ButtonProps, "size" | "variant">): ReactElement {
  return (
    <_QuestionnairePrimitive.Next
      className={cn("col-start-3 row-start-1 justify-self-end", className)}
      data-slot="questionnaire-next"
      render={<Button size={size} variant={variant} />}
      {...props}
    >
      {children ?? "Next"}
    </_QuestionnairePrimitive.Next>
  );
}

export function QuestionnaireSubmit({
  children,
  className,
  size = "default",
  variant = "default",
  ...props
}: ComponentProps<typeof _QuestionnairePrimitive.Submit> &
  Pick<ButtonProps, "size" | "variant">): ReactElement {
  return (
    <_QuestionnairePrimitive.Submit
      className={cn("col-start-3 row-start-1 justify-self-end", className)}
      data-slot="questionnaire-submit"
      render={<Button size={size} variant={variant} />}
      {...props}
    >
      {children ?? "Submit"}
    </_QuestionnairePrimitive.Submit>
  );
}

export const QuestionnairePrimitive = _QuestionnairePrimitive;
