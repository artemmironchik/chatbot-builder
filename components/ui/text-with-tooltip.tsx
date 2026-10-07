"use client";

import { useEffect, useRef, useState } from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "~/ui/tooltip";

import { cn } from "~/lib/cn";

type TextWithTooltipProps = {
  text: string | number;
  className?: string;
  delayDuration?: number;
};

export function TextWithTooltip({
  text,
  className,
  delayDuration = 200,
}: TextWithTooltipProps) {
  const [isTruncated, setIsTruncated] = useState<boolean>(false);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkTruncation = () => {
      if (textRef.current) {
        const { scrollWidth, clientWidth } = textRef.current;
        setIsTruncated(scrollWidth > clientWidth);
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      checkTruncation();
    });

    if (textRef.current) {
      resizeObserver.observe(textRef.current);
    }

    checkTruncation();

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <TooltipProvider delay={delayDuration}>
      <Tooltip disabled={!isTruncated} disableHoverablePopup>
        <TooltipTrigger
          render={
            <div
              className={cn(
                "truncate",
                !isTruncated && "pointer-events-none",
                className
              )}
              ref={textRef}
            >
              {text}
            </div>
          }
        />
        <TooltipContent className="max-w-70">{text}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
