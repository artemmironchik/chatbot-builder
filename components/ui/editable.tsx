"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type ChangeEvent,
  type ComponentProps,
  type ComponentRef,
  createContext,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { useComposedRefs } from "~/ui/lib/compose-refs";
import { VisuallyHiddenInput } from "~/ui/visually-hidden-input";

import { useAsRef } from "~/hooks/use-as-ref";
import { useIsomorphicLayoutEffect } from "~/hooks/use-isomorphic-layout-effect";
import { useLazyRef } from "~/hooks/use-lazy-ref";

import { cn } from "~/lib/cn";

const ROOT_NAME = "Editable";
const LABEL_NAME = "EditableLabel";
const AREA_NAME = "EditableArea";
const PREVIEW_NAME = "EditablePreview";
const INPUT_NAME = "EditableInput";
const TRIGGER_NAME = "EditableTrigger";
const TOOLBAR_NAME = "EditableToolbar";
const CANCEL_NAME = "EditableCancel";
const SUBMIT_NAME = "EditableSubmit";

type RootElement = ComponentRef<typeof Editable>;

interface StoreState {
  editing: boolean;
  value: string;
}

interface Store {
  getState: () => StoreState;
  notify: () => void;
  setState: <K extends keyof StoreState>(key: K, value: StoreState[K]) => void;
  subscribe: (callback: () => void) => () => void;
}

const StoreContext = createContext<Store | null>(null);

function useStoreContext(consumerName: string) {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

export function useEditable<T>(
  selector: (state: StoreState) => T,

  ogStore?: Store | null
): T {
  const contextStore = useContext(StoreContext);

  const store = ogStore ?? contextStore;

  if (!store) {
    throw new Error(`\`useEditable\` must be used within \`${ROOT_NAME}\``);
  }

  const getSnapshot = () => selector(store.getState());

  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}
interface EditableContextValue {
  autosize: boolean;
  defaultValue: string;
  disabled?: boolean;
  hasLabel: boolean;
  inputId: string;
  invalid?: boolean;
  labelId: string;
  maxLength?: number;
  onCancel: () => void;
  onEdit: () => void;
  onEnterKeyDown?: (event: KeyboardEvent) => void;
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  onSubmit: (value: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  required?: boolean;
  rootId: string;
  setHasLabel: (mounted: boolean) => void;
  triggerMode: "click" | "dblclick" | "focus";
}

const EditableContext = createContext<EditableContextValue | null>(null);

function useEditableContext(consumerName: string) {
  const context = useContext(EditableContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

export interface EditableProps
  extends Omit<
    ComponentProps<"div"> & useRender.ComponentProps<"div">,
    "onSubmit"
  > {
  autosize?: boolean;
  defaultEditing?: boolean;
  defaultValue?: string;
  disabled?: boolean;
  editing?: boolean;
  id?: string;
  invalid?: boolean;
  maxLength?: number;
  name?: string;
  onCancel?: () => void;
  onEdit?: () => void;
  onEditingChange?: (editing: boolean) => void;
  onEnterKeyDown?: (event: KeyboardEvent) => void;
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  onSubmit?: (value: string) => void;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  required?: boolean;
  triggerMode?: EditableContextValue["triggerMode"];
  value?: string;
}

export function Editable(props: EditableProps) {
  const {
    value: valueProp,
    defaultValue = "",
    defaultEditing,
    editing: editingProp,
    onValueChange,
    onEditingChange,
    onCancel: onCancelProp,
    onEdit: onEditProp,
    onSubmit: onSubmitProp,
    onEscapeKeyDown,
    onEnterKeyDown,
    maxLength,
    name,
    placeholder,
    triggerMode = "click",
    render,
    autosize = false,
    disabled,
    required,
    readOnly,
    invalid,
    className,
    id,
    ref,
    ...rootProps
  } = props;

  const instanceId = useId();
  const rootId = id ?? instanceId;

  const inputId = useId();
  const labelId = useId();
  const [hasLabel, setHasLabel] = useState(false);

  const previousValueRef = useRef(defaultValue);

  const [formTrigger, setFormTrigger] = useState<RootElement | null>(null);
  const composedRef = useComposedRefs(ref, (node) => setFormTrigger(node));
  const isFormControl = formTrigger ? !!formTrigger.closest("form") : true;

  const listenersRef = useLazyRef(() => new Set<() => void>());
  const stateRef = useLazyRef<StoreState>(() => ({
    editing: editingProp ?? defaultEditing ?? false,
    value: valueProp ?? defaultValue,
  }));

  const propsRef = useAsRef({
    onCancel: onCancelProp,
    onEdit: onEditProp,
    onEditingChange,
    onEnterKeyDown,
    onEscapeKeyDown,
    onSubmit: onSubmitProp,
    onValueChange,
  });

  // kept: store identity is the cache key for useSyncExternalStore subscribers
  const store = useMemo<Store>(
    () => ({
      getState: () => stateRef.current,
      notify: () => {
        for (const cb of listenersRef.current) {
          cb();
        }
      },
      setState: (key, value) => {
        if (Object.is(stateRef.current[key], value)) return;

        if (key === "value" && typeof value === "string") {
          stateRef.current.value = value;
          propsRef.current.onValueChange?.(value);
        } else if (key === "editing" && typeof value === "boolean") {
          stateRef.current.editing = value;
          propsRef.current.onEditingChange?.(value);
        } else {
          stateRef.current[key] = value;
        }

        store.notify();
      },
      subscribe: (cb) => {
        listenersRef.current.add(cb);
        return () => listenersRef.current.delete(cb);
      },
    }),
    [listenersRef, stateRef, propsRef]
  );

  const value = useEditable((state) => state.value, store);

  useIsomorphicLayoutEffect(() => {
    if (valueProp !== undefined) {
      store.setState("value", valueProp);
    }
  }, [valueProp]);

  useIsomorphicLayoutEffect(() => {
    if (editingProp !== undefined) {
      store.setState("editing", editingProp);
    }
  }, [editingProp]);

  const onCancel = () => {
    const prevValue = previousValueRef.current;
    store.setState("value", prevValue);
    store.setState("editing", false);
    propsRef.current.onCancel?.();
  };

  const onEdit = () => {
    const currentValue = store.getState().value;
    previousValueRef.current = currentValue;
    store.setState("editing", true);
    propsRef.current.onEdit?.();
  };

  const onSubmit = (newValue: string) => {
    store.setState("value", newValue);
    store.setState("editing", false);
    propsRef.current.onSubmit?.(newValue);
  };

  const contextValue: EditableContextValue = {
    autosize,
    defaultValue,
    disabled,
    hasLabel,
    inputId,
    invalid,
    labelId,
    maxLength,
    onCancel,
    onEdit,
    onEnterKeyDown,
    onEscapeKeyDown,
    onSubmit,
    placeholder,
    readOnly,
    required,
    rootId,
    setHasLabel,
    triggerMode,
  };

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn("flex min-w-0 flex-col gap-2", className),
        id,
        ref: composedRef,
      },
      rootProps
    ),
    render,
    state: {
      slot: "editable",
    },
  });

  return (
    <StoreContext.Provider value={store}>
      <EditableContext.Provider value={contextValue}>
        {element}
        {isFormControl && (
          <VisuallyHiddenInput
            control={formTrigger}
            disabled={disabled}
            name={name}
            readOnly={readOnly}
            required={required}
            type="hidden"
            value={value}
          />
        )}
      </EditableContext.Provider>
    </StoreContext.Provider>
  );
}

interface EditableLabelProps
  extends ComponentProps<"label">,
    useRender.ComponentProps<"label"> {}

export function EditableLabel(props: EditableLabelProps) {
  const { className, children, render, ref, ...labelProps } = props;
  const context = useEditableContext(LABEL_NAME);
  const editing = useEditable((state) => state.editing);
  const { setHasLabel } = context;
  useEffect(() => {
    setHasLabel(true);
    return () => setHasLabel(false);
  }, [setHasLabel]);

  return useRender({
    defaultTagName: "label",
    props: mergeProps<"label">(
      {
        id: context.labelId,
        ref,
        // htmlFor only when input is rendered (editing mode); avoids orphan label-for warnings
        ...(editing && { htmlFor: context.inputId }),
        children,
        className: cn(
          // Typography
          "font-medium text-sm leading-none",
          // State
          "peer-disabled:disabled-state peer-disabled:cursor-not-allowed",
          // Required marker
          "data-required:after:ml-0.5 data-required:after:text-destructive data-required:after:content-['*']",
          className
        ),
      },
      labelProps
    ),
    render,
    state: {
      slot: "editable-label",
      ...(context.disabled && { disabled: "" }),
      ...(context.invalid && { invalid: "" }),
      ...(context.required && { required: "" }),
    },
  });
}

interface EditableAreaProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

export function EditableArea(props: EditableAreaProps) {
  const { className, render, ref, ...areaProps } = props;
  const context = useEditableContext(AREA_NAME);
  const editing = useEditable((state) => state.editing);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          // Layout & Size
          "relative inline-flex h-field-md w-full",
          // Typography
          "text-base text-foreground",
          // State
          "has-disabled:disabled-state data-disabled:cursor-not-allowed",
          // Responsive
          "sm:h-field-sm sm:text-sm",
          className
        ),
        ref,
        role: "group",
      },
      areaProps
    ),
    render,
    state: {
      slot: "editable-area",
      ...(context.disabled && { disabled: "" }),
      ...(editing && { editing: "" }),
    },
  });
}

interface EditablePreviewProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}

export function EditablePreview(props: EditablePreviewProps) {
  const {
    onClick: onClickProp,
    onDoubleClick: onDoubleClickProp,
    onFocus: onFocusProp,
    onKeyDown: onKeyDownProp,
    className,
    render,
    ref,
    ...previewProps
  } = props;

  const context = useEditableContext(PREVIEW_NAME);
  const value = useEditable((state) => state.value);
  const editing = useEditable((state) => state.editing);

  const propsRef = useAsRef({
    onClick: onClickProp,
    onDoubleClick: onDoubleClickProp,
    onFocus: onFocusProp,
    onKeyDown: onKeyDownProp,
  });

  const onTrigger = () => {
    if (context.disabled || context.readOnly) return;
    context.onEdit();
  };

  const onClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    propsRef.current.onClick?.(event);
    if (event.defaultPrevented || context.triggerMode !== "click") return;

    onTrigger();
  };

  const onDoubleClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    propsRef.current.onDoubleClick?.(event);
    if (event.defaultPrevented || context.triggerMode !== "dblclick") return;

    onTrigger();
  };

  const onFocus = (event: ReactFocusEvent<HTMLDivElement>) => {
    propsRef.current.onFocus?.(event);
    if (event.defaultPrevented || context.triggerMode !== "focus") return;

    onTrigger();
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    propsRef.current.onKeyDown?.(event);
    if (event.defaultPrevented) return;

    if (event.key === "Enter") {
      const nativeEvent = event.nativeEvent;
      if (context.onEnterKeyDown) {
        context.onEnterKeyDown(nativeEvent);
        if (nativeEvent.defaultPrevented) return;
      }
      onTrigger();
    }
  };

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        role: "button",
        tabIndex: context.disabled || context.readOnly ? undefined : 0,
        ...(context.hasLabel && { "aria-labelledby": context.labelId }),
        children: value || context.placeholder,
        className: cn(
          // Layout & Size
          "flex w-full min-w-0 items-center truncate",
          // Shape & Border
          "rounded-inherit outline-none",
          // Cursor / state
          "cursor-text data-disabled:cursor-not-allowed data-readonly:cursor-default data-[empty]:text-placeholder",
          className
        ),
        onClick,
        onDoubleClick,
        onFocus,
        onKeyDown,
        ref,
      },
      previewProps
    ),
    render,
    state: {
      slot: "editable-preview",
      ...(context.disabled && { disabled: "" }),
      ...(context.readOnly && { readonly: "" }),
      ...(!value && { empty: true }),
    },
  });

  if (editing || context.readOnly) return null;

  return element;
}

interface EditableInputProps
  extends ComponentProps<"input">,
    useRender.ComponentProps<"input"> {
  autoSelect?: boolean;
  maxLength?: number;
}

export function EditableInput(props: EditableInputProps) {
  const {
    onBlur: onBlurProp,
    onChange: onChangeProp,
    onKeyDown: onKeyDownProp,
    className,
    disabled,
    readOnly,
    required,
    maxLength,
    autoSelect = false,
    render,
    ref,
    ...inputProps
  } = props;

  const context = useEditableContext(INPUT_NAME);
  const store = useStoreContext(INPUT_NAME);
  const value = useEditable((state) => state.value);
  const editing = useEditable((state) => state.editing);
  const inputRef = useRef<HTMLInputElement>(null);
  const composedRef = useComposedRefs(ref, inputRef);

  const propsRef = useAsRef({
    onBlur: onBlurProp,
    onChange: onChangeProp,
    onKeyDown: onKeyDownProp,
  });

  const isDisabled = disabled || context.disabled;
  const isReadOnly = readOnly || context.readOnly;
  const isRequired = required || context.required;

  const onAutosize = (target: HTMLInputElement | HTMLTextAreaElement) => {
    if (!context.autosize) return;

    if (target instanceof HTMLTextAreaElement) {
      target.style.height = "0";
      target.style.height = `${target.scrollHeight}px`;
    } else {
      target.style.width = "0";
      target.style.width = `${target.scrollWidth + 4}px`;
    }
  };

  const onBlur = (event: ReactFocusEvent<HTMLInputElement>) => {
    if (isDisabled || isReadOnly) return;

    propsRef.current.onBlur?.(event);
    if (event.defaultPrevented) return;

    const relatedTarget = event.relatedTarget;

    const isAction =
      relatedTarget instanceof HTMLElement &&
      (relatedTarget.closest(`[data-slot="editable-trigger"]`) ||
        relatedTarget.closest(`[data-slot="editable-cancel"]`));

    if (!isAction) {
      context.onSubmit(value);
    }
  };

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (isDisabled || isReadOnly) return;

    propsRef.current.onChange?.(event);
    if (event.defaultPrevented) return;

    store.setState("value", event.target.value);
    onAutosize(event.target);
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (isDisabled || isReadOnly) return;

    propsRef.current.onKeyDown?.(event);
    if (event.defaultPrevented) return;

    if (event.key === "Escape") {
      const nativeEvent = event.nativeEvent;
      if (context.onEscapeKeyDown) {
        context.onEscapeKeyDown(nativeEvent);
        if (nativeEvent.defaultPrevented) return;
      }
      context.onCancel();
    } else if (event.key === "Enter") {
      context.onSubmit(value);
    }
  };

  useIsomorphicLayoutEffect(() => {
    if (!editing || isDisabled || isReadOnly || !inputRef.current) return;

    const frameId = window.requestAnimationFrame(() => {
      if (!inputRef.current) return;

      inputRef.current.focus();
      if (autoSelect) {
        inputRef.current.select();
      }
      onAutosize(inputRef.current);
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [editing, onAutosize, isDisabled, isReadOnly, autoSelect]);

  const element = useRender({
    defaultTagName: "input",
    props: mergeProps<"input">(
      {
        id: context.inputId,
        ...(context.hasLabel && { "aria-labelledby": context.labelId }),
        "aria-invalid": context.invalid,
        "aria-required": isRequired,
        className: cn(
          // Layout & Size
          "min-w-0",
          context.autosize ? "w-auto" : "w-full",
          // Shape & Border
          "rounded-inherit bg-transparent outline-none",
          // Typography
          "placeholder:text-placeholder",
          // Transitions (autofill flash lock)
          "autofill-no-flash",
          // State
          "disabled:cursor-not-allowed",
          className
        ),
        disabled: isDisabled,
        maxLength,
        onBlur,
        onChange,
        onKeyDown,
        placeholder: context.placeholder,
        readOnly: isReadOnly,
        ref: composedRef,
        required: isRequired,
        value,
      },
      inputProps
    ),
    render,
    state: {
      slot: "editable-input",
    },
  });

  if (!(editing || isReadOnly)) return null;

  return element;
}

interface EditableTriggerProps
  extends ComponentProps<"button">,
    useRender.ComponentProps<"button"> {
  forceMount?: boolean;
}

export function EditableTrigger(props: EditableTriggerProps) {
  const { forceMount = false, render, ref, ...triggerProps } = props;
  const context = useEditableContext(TRIGGER_NAME);
  const editing = useEditable((state) => state.editing);

  const onTrigger = () => {
    if (context.disabled || context.readOnly) return;
    context.onEdit();
  };

  const element = useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        "aria-controls": context.rootId,
        "aria-disabled": context.disabled || context.readOnly,
        onClick: context.triggerMode === "click" ? onTrigger : undefined,
        onDoubleClick:
          context.triggerMode === "dblclick" ? onTrigger : undefined,
        ref,
        type: "button",
      },
      triggerProps
    ),
    render,
    state: {
      slot: "editable-trigger",
      ...(context.disabled && { disabled: "" }),
      ...(context.readOnly && { readonly: "" }),
    },
  });

  if (!forceMount && (editing || context.readOnly)) return null;

  return element;
}

interface EditableToolbarProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  orientation?: "horizontal" | "vertical";
}

export function EditableToolbar(props: EditableToolbarProps) {
  const {
    className,
    orientation = "horizontal",
    render,
    ref,
    ...toolbarProps
  } = props;
  const context = useEditableContext(TOOLBAR_NAME);

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-controls": context.rootId,
        "aria-orientation": orientation,
        className: cn(
          "flex items-center gap-2",
          orientation === "vertical" && "flex-col",
          className
        ),
        ref,
        role: "toolbar",
      },
      toolbarProps
    ),
    render,
    state: {
      slot: "editable-toolbar",
    },
  });
}

interface EditableCancelProps
  extends ComponentProps<"button">,
    useRender.ComponentProps<"button"> {}

export function EditableCancel(props: EditableCancelProps) {
  const { onClick: onClickProp, render, ref, ...cancelProps } = props;
  const context = useEditableContext(CANCEL_NAME);
  const editing = useEditable((state) => state.editing);

  const propsRef = useAsRef({
    onClick: onClickProp,
  });

  const onClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (context.disabled || context.readOnly) return;

    propsRef.current.onClick?.(event);
    if (event.defaultPrevented) return;

    context.onCancel();
  };

  const element = useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        "aria-controls": context.rootId,
        onClick,
        ref,
        type: "button",
      },
      cancelProps
    ),
    render,
    state: {
      slot: "editable-cancel",
    },
  });

  if (!(editing || context.readOnly)) return null;

  return element;
}

interface EditableSubmitProps
  extends ComponentProps<"button">,
    useRender.ComponentProps<"button"> {}

export function EditableSubmit(props: EditableSubmitProps) {
  const { onClick: onClickProp, render, ref, ...submitProps } = props;
  const context = useEditableContext(SUBMIT_NAME);
  const value = useEditable((state) => state.value);
  const editing = useEditable((state) => state.editing);

  const propsRef = useAsRef({
    onClick: onClickProp,
  });

  const onClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (context.disabled || context.readOnly) return;

    propsRef.current.onClick?.(event);
    if (event.defaultPrevented) return;

    context.onSubmit(value);
  };

  const element = useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        "aria-controls": context.rootId,
        onClick,
        ref,
        type: "button",
      },
      submitProps
    ),
    render,
    state: {
      slot: "editable-submit",
    },
  });

  if (!(editing || context.readOnly)) return null;

  return element;
}
