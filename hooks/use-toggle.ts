"use client";

import { parseAsBoolean, parseAsString, useQueryState } from "nuqs";
import { type Dispatch, type SetStateAction, useState } from "react";

export type useToggleProps = {
  open: boolean;
  onOpenChange: Dispatch<SetStateAction<boolean>>;
};

export const useToggle = (defaultOpen = false): useToggleProps => {
  const [open, setOpen] = useState<boolean>(defaultOpen);

  return {
    onOpenChange: setOpen,
    open,
  };
};

export const useToggleQueryState = (key: string) => {
  const [open, onOpenChange] = useQueryState(
    key,
    parseAsBoolean.withDefault(false).withOptions({
      clearOnDefault: true,
    })
  );

  return {
    onOpenChange,
    open,
  };
};

export const useIdQueryState = (key: string) => {
  const [id, onIdChange] = useQueryState(
    key,
    parseAsString.withOptions({
      clearOnDefault: true,
    })
  );

  return {
    id,
    onIdChange,
  };
};
