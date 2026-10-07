"use client";

import { dataTableConfig } from "~/components/data/shared/config";
import type { JoinOperator } from "~/components/data/shared/types";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/ui/select";

const JOIN_OPERATOR_ITEMS: Record<JoinOperator, string> = {
  and: "and",
  or: "or",
};

interface JoinOperatorCellProps {
  index: number;
  joinOperator: JoinOperator;
  listboxId: string;
  setJoinOperator: (value: JoinOperator) => void;
}

/**
 * Three-state cell at the start of each filter row in `<DataTableFilterList>`:
 * - Row 0 renders "Where" label.
 * - Row 1 renders the interactive join-operator select.
 * - Subsequent rows render the static joined operator text.
 *
 * Only consumed by filter-list; filter-menu has no join-operator concept.
 */
export function JoinOperatorCell({
  index,
  joinOperator,
  listboxId,
  setJoinOperator,
}: JoinOperatorCellProps) {
  return (
    <div className="min-w-18 text-center">
      {index === 0 ? (
        <span className="text-muted-foreground text-sm">Where</span>
      ) : index === 1 ? (
        <Select
          items={JOIN_OPERATOR_ITEMS}
          modal={false}
          onValueChange={(value) => {
            if (value == null) return;
            setJoinOperator(value as JoinOperator);
          }}
          value={joinOperator}
        >
          <SelectTrigger
            aria-controls={listboxId}
            aria-label="Select join operator"
            className="w-full min-w-0 lowercase"
            size="sm"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent
            className="min-w-(--anchor-width) lowercase"
            id={listboxId}
            indicator="end"
          >
            {dataTableConfig.joinOperators.map((joinOperator) => (
              <SelectItem key={joinOperator} value={joinOperator}>
                {joinOperator}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <span className="text-muted-foreground text-sm">{joinOperator}</span>
      )}
    </div>
  );
}
