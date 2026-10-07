"use client";

import type { ReactElement } from "react";

import { Tooltip, TooltipContent, TooltipTrigger } from "~/ui/tooltip";

import { useMediaPlayerContext } from "./context";
import type { MediaPlayerTooltipProps } from "./types";

export function MediaPlayerTooltip(props: MediaPlayerTooltipProps) {
  const { tooltip, shortcut, sideOffset, children, ...tooltipProps } = props;

  const context = useMediaPlayerContext("MediaPlayerTooltip");
  const tooltipSideOffset = sideOffset ?? context.tooltipSideOffset;

  if (!(tooltip || shortcut) || context.withoutTooltip) return <>{children}</>;

  return (
    <Tooltip {...tooltipProps}>
      <TooltipTrigger
        className="focus-visible:focus-ring text-foreground"
        render={children as ReactElement}
      />
      <TooltipContent
        className="border bg-accent font-medium text-foreground data-[side=top]:mb-3.5 [&>span]:hidden"
        portalProps={{ container: context.portalContainer as HTMLElement }}
        sideOffset={tooltipSideOffset}
      >
        <div className="flex items-center gap-2">
          <p>{tooltip}</p>
          {Array.isArray(shortcut) ? (
            <div className="flex items-center gap-1">
              {shortcut.map((shortcutKey) => (
                <kbd
                  className="select-none rounded border bg-secondary px-1.5 py-0.5 font-mono text-foreground text-xs shadow-xs"
                  key={shortcutKey}
                >
                  <abbr className="no-underline" title={shortcutKey}>
                    {shortcutKey}
                  </abbr>
                </kbd>
              ))}
            </div>
          ) : (
            shortcut && (
              <kbd
                className="select-none rounded border bg-secondary px-1.5 py-px font-mono text-foreground text-xs shadow-xs"
                key={shortcut}
              >
                <abbr className="no-underline" title={shortcut}>
                  {shortcut}
                </abbr>
              </kbd>
            )
          )}
        </div>
      </TooltipContent>
    </Tooltip>
  );
}
