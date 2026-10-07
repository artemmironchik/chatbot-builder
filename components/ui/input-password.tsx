"use client";

import { EyeIcon, EyeOffIcon } from "lucide-react";
import { type ReactElement, useId, useState } from "react";

import type { InputProps } from "~/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "~/ui/input-group";

import { cn } from "~/lib/cn";

export type InputPasswordProps = Omit<InputProps, "type"> & {
  showToggle?: boolean;
  defaultVisible?: boolean;
  toggleAriaLabels?: { show?: string; hide?: string };
};

export function InputPassword({
  showToggle = true,
  defaultVisible = false,
  toggleAriaLabels,
  className,
  id: idProp,
  autoComplete = "off",
  ...rest
}: InputPasswordProps): ReactElement {
  const reactId = useId();
  const inputId = idProp ?? reactId;
  const [visible, setVisible] = useState<boolean>(defaultVisible);

  const showLabel = toggleAriaLabels?.show ?? "Show password";
  const hideLabel = toggleAriaLabels?.hide ?? "Hide password";

  return (
    <InputGroup className={cn(className)}>
      <InputGroupInput
        {...rest}
        autoComplete={autoComplete}
        id={inputId}
        type={visible ? "text" : "password"}
      />
      {showToggle && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            aria-controls={inputId}
            aria-label={visible ? hideLabel : showLabel}
            aria-pressed={visible}
            onPointerDown={(e) => {
              e.preventDefault();
              setVisible((prev) => !prev);
            }}
            size="xs"
            variant="ghost"
          >
            {visible ? <EyeOffIcon /> : <EyeIcon />}
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}
