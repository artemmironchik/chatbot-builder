"use client";

import { Button } from "~/ui/button";

const questionClassName =
  "max-w-[90%] self-end whitespace-pre-wrap rounded-2xl rounded-tr-md border border-primary/35 bg-primary/10 px-3 py-2 text-left font-normal text-sm leading-6";

export function SuggestedQuestions({
  questions,
  onSelect,
  disabled = false,
}: {
  questions: string[];
  onSelect?: (question: string) => void;
  disabled?: boolean;
}) {
  if (!questions.length) return null;

  return (
    <div
      aria-label="Suggested questions"
      className="flex flex-col items-end gap-2"
      role="group"
    >
      {questions.map((question, index) =>
        onSelect ? (
          <Button
            className={`${questionClassName} h-auto sm:h-auto`}
            disabled={disabled}
            key={`${index}-${question}`}
            onClick={() => onSelect(question)}
            variant="outline"
          >
            {question}
          </Button>
        ) : (
          <p className={questionClassName} key={`${index}-${question}`}>
            {question}
          </p>
        )
      )}
    </div>
  );
}
