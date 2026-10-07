"use client";

import type { ExtractTableMeta, RowData } from "@tanstack/react-table";
import { memo, useCallback, useState } from "react";

import type { PasteDialogState } from "~/components/data/grid/types";
import type { DataGridFeatures } from "~/components/data/shared/features";

import { Button } from "~/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/ui/dialog";
import { Label } from "~/ui/label";
import { Radio, RadioGroup } from "~/ui/radio-group";

import { useAsRef } from "~/hooks/use-as-ref";

interface DataGridPasteDialogProps<TData extends RowData> {
  pasteDialog: PasteDialogState;
  tableMeta: ExtractTableMeta<DataGridFeatures, TData>;
}

export function DataGridPasteDialog<TData extends RowData>({
  tableMeta,
  pasteDialog,
}: DataGridPasteDialogProps<TData>) {
  const onPasteDialogOpenChange = tableMeta?.onPasteDialogOpenChange;
  const onCellsPaste = tableMeta?.onCellsPaste;

  if (!pasteDialog.open) return null;

  return (
    <PasteDialog
      onCellsPaste={onCellsPaste}
      onPasteDialogOpenChange={onPasteDialogOpenChange}
      pasteDialog={pasteDialog}
    />
  );
}

interface PasteDialogProps
  extends Pick<
      ExtractTableMeta<DataGridFeatures, RowData>,
      "onPasteDialogOpenChange" | "onCellsPaste"
    >,
    Required<
      Pick<ExtractTableMeta<DataGridFeatures, RowData>, "pasteDialog">
    > {}

// kept memo: custom comparator skips re-render when dialog is closed; React
// Compiler only auto-memoizes default Object.is equality, not domain-specific
// open-state gates (per React docs: memo with arePropsEqual is not replaced)
const PasteDialog = memo(PasteDialogImpl, (prev, next) => {
  if (prev.pasteDialog.open !== next.pasteDialog.open) return false;
  if (!next.pasteDialog.open) return true;
  if (prev.pasteDialog.rowsNeeded !== next.pasteDialog.rowsNeeded) return false;

  return true;
});

function PasteDialogImpl({
  pasteDialog,
  onPasteDialogOpenChange,
  onCellsPaste,
}: PasteDialogProps) {
  const propsRef = useAsRef({
    onCellsPaste,
    onPasteDialogOpenChange,
  });

  const [mode, setMode] = useState<"expand" | "no-expand">("expand");

  const onOpenChange = useCallback(
    (open: boolean) => {
      propsRef.current.onPasteDialogOpenChange?.(open);
    },
    [propsRef]
  );

  const onCancel = useCallback(() => {
    propsRef.current.onPasteDialogOpenChange?.(false);
  }, [propsRef]);

  const onContinue = useCallback(() => {
    propsRef.current.onCellsPaste?.(mode === "expand");
  }, [mode, propsRef]);

  return (
    <Dialog onOpenChange={onOpenChange} open={pasteDialog.open}>
      <DialogContent data-grid-popover="">
        <DialogHeader>
          <DialogTitle>Do you want to add more rows?</DialogTitle>
          <DialogDescription>
            We need <strong>{pasteDialog.rowsNeeded}</strong> additional row
            {pasteDialog.rowsNeeded === 1 ? "" : "s"} to paste everything from
            your clipboard.
          </DialogDescription>
        </DialogHeader>
        <RadioGroup
          className="py-1"
          name="expand-option"
          onValueChange={(value) => setMode(value as "expand" | "no-expand")}
          value={mode}
        >
          <Label className="flex cursor-pointer items-start gap-3">
            <Radio className="mt-0.5" value="expand" />
            <div className="flex flex-col gap-1">
              <span className="font-medium text-sm leading-none">
                Create new rows
              </span>
              <span className="text-muted-foreground text-sm">
                Add {pasteDialog.rowsNeeded} new row
                {pasteDialog.rowsNeeded === 1 ? "" : "s"} to the table and paste
                all data
              </span>
            </div>
          </Label>
          <Label className="flex cursor-pointer items-start gap-3">
            <Radio className="mt-0.5" value="no-expand" />
            <div className="flex flex-col gap-1">
              <span className="font-medium text-sm leading-none">
                Keep current rows
              </span>
              <span className="text-muted-foreground text-sm">
                Paste only what fits in the existing rows
              </span>
            </div>
          </Label>
        </RadioGroup>
        <DialogFooter>
          <Button onClick={onCancel} variant="outline">
            Cancel
          </Button>
          <Button onClick={onContinue}>Continue</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
