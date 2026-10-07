/**
 * Based on React Aria's Button implementation
 * @see https://github.com/adobe/react-spectrum/blob/main/packages/react-aria-components/src/Button.tsx
 */

import { useRender } from "@base-ui/react/use-render";
import {
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type SyntheticEvent,
  useId,
  useMemo,
} from "react";

interface UsePendingOptions {
  disabled?: boolean;
  id?: string;
  isPending?: boolean;
}

interface UsePendingReturn<T extends HTMLElement = HTMLElement> {
  isPending: boolean;
  pendingProps: HTMLAttributes<T> & {
    "aria-busy"?: "true";
    "aria-disabled"?: "true";
    "data-pending"?: true;
    "data-disabled"?: true;
  };
}

export function usePending<T extends HTMLElement = HTMLElement>(
  options: UsePendingOptions = {}
): UsePendingReturn<T> {
  const { id, isPending = false, disabled = false } = options;

  const instanceId = useId();
  const pendingId = id || instanceId;

  const pendingProps = useMemo(() => {
    const props: HTMLAttributes<T> & {
      "aria-busy"?: "true";
      "aria-disabled"?: "true";
      "data-pending"?: true;
      "data-disabled"?: true;
    } = {
      id: pendingId,
    };

    if (isPending) {
      props["aria-busy"] = "true";
      props["aria-disabled"] = "true";
      props["data-pending"] = true;

      function onEventPrevent(event: SyntheticEvent) {
        event.preventDefault();
      }

      function onKeyEventPrevent(event: ReactKeyboardEvent<T>) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
        }
      }

      props.onClick = onEventPrevent;
      props.onPointerDown = onEventPrevent;
      props.onPointerUp = onEventPrevent;
      props.onMouseDown = onEventPrevent;
      props.onMouseUp = onEventPrevent;
      props.onKeyDown = onKeyEventPrevent;
      props.onKeyUp = onKeyEventPrevent;
    }

    if (disabled) {
      props["data-disabled"] = true;
    }

    return props;
  }, [isPending, disabled, pendingId]);

  return useMemo(
    () => ({
      isPending,
      pendingProps,
    }),
    [pendingProps, isPending]
  );
}

interface PendingProps extends useRender.ComponentProps<"div"> {
  disabled?: boolean;
  id?: string;
  isPending?: boolean;
}

export function Pending({
  id,
  isPending,
  disabled,
  render,
  ...props
}: PendingProps) {
  const { pendingProps } = usePending({ disabled, id, isPending });

  return useRender({
    props: {
      ...props,
      ...pendingProps,
    },
    render,
    state: {
      slot: "pending",
    },
  });
}
