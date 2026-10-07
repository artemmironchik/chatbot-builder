"use client";

import { CommandIcon, FileSpreadsheetIcon } from "lucide-react";
import { useQueryState } from "nuqs";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
} from "react";

import { ToggleGroup, ToggleGroupItem } from "~/ui/toggle-group";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "~/ui/tooltip";

export const FILTER_FLAGS = [
  {
    icon: FileSpreadsheetIcon,
    label: "Advanced filters",
    tooltipDescription: "Airtable-like advanced filters for filtering rows.",
    tooltipTitle: "Advanced filters",
    value: "advancedFilters",
  },
  {
    icon: CommandIcon,
    label: "Command filters",
    tooltipDescription: "Linear-like command palette for filtering rows.",
    tooltipTitle: "Command filter chips",
    value: "commandFilters",
  },
] as const;

export type FilterFlag = (typeof FILTER_FLAGS)[number]["value"];

interface FeatureFlagsContextValue {
  enableAdvancedFilter: boolean;
  filterFlag: FilterFlag | null;
}

const FeatureFlagsContext = createContext<FeatureFlagsContextValue | null>(
  null
);

export function useFeatureFlags(): FeatureFlagsContextValue {
  const ctx = useContext(FeatureFlagsContext);
  if (!ctx) {
    throw new Error(
      "useFeatureFlags must be used within a FeatureFlagsProvider"
    );
  }
  return ctx;
}

const FLAG_VALUES = FILTER_FLAGS.map((f) => f.value);

export function FeatureFlagsProvider({ children }: { children: ReactNode }) {
  const [filterFlag, setFilterFlag] = useQueryState<FilterFlag | null>(
    "filterFlag",
    {
      clearOnDefault: true,
      defaultValue: null,
      eq: (a, b) => !(a || b) || a === b,
      parse: (value) => {
        if (!value) return null;
        return FLAG_VALUES.includes(value as FilterFlag)
          ? (value as FilterFlag)
          : null;
      },
      serialize: (value) => value ?? "",
      shallow: false,
    }
  );

  const onChange = useCallback(
    (values: readonly string[]) => {
      const value = values[0];
      setFilterFlag(
        value && FLAG_VALUES.includes(value as FilterFlag)
          ? (value as FilterFlag)
          : null
      );
    },
    [setFilterFlag]
  );

  const contextValue = useMemo<FeatureFlagsContextValue>(
    () => ({
      enableAdvancedFilter:
        filterFlag === "advancedFilters" || filterFlag === "commandFilters",
      filterFlag,
    }),
    [filterFlag]
  );

  return (
    <FeatureFlagsContext.Provider value={contextValue}>
      <ToggleGroup
        onValueChange={onChange}
        size="sm"
        value={filterFlag ? [filterFlag] : []}
        variant="outline"
      >
        <TooltipProvider delay={700}>
          {FILTER_FLAGS.map((flag) => (
            <Tooltip key={flag.value}>
              <ToggleGroupItem render={<TooltipTrigger />} value={flag.value}>
                <flag.icon />
                {flag.label}
              </ToggleGroupItem>
              <TooltipContent align="start" side="bottom" sideOffset={6}>
                <div>{flag.tooltipTitle}</div>
                <p className="text-balance text-muted-foreground text-xs">
                  {flag.tooltipDescription}
                </p>
              </TooltipContent>
            </Tooltip>
          ))}
        </TooltipProvider>
      </ToggleGroup>
      {children}
    </FeatureFlagsContext.Provider>
  );
}
