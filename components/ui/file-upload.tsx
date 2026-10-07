"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  FileArchiveIcon,
  FileAudioIcon,
  FileCodeIcon,
  FileCogIcon,
  FileIcon,
  FileTextIcon,
  FileVideoIcon,
  UploadIcon,
} from "lucide-react";
import {
  type ChangeEvent,
  type ComponentProps,
  createContext,
  type ClipboardEvent as ReactClipboardEvent,
  type DragEvent as ReactDragEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";

import { FieldError } from "~/ui/field";
import type { Orientation } from "~/ui/lib/ui-types";
import { toast } from "~/ui/toast-helpers";

import { useAsRef } from "~/hooks/use-as-ref";
import { useLazyRef } from "~/hooks/use-lazy-ref";

import { cn } from "~/lib/cn";

import { formatBytes } from "~/utils/files";
import { tryCatch } from "~/utils/try-catch";

const ROOT_NAME = "FileUpload";
const DROPZONE_NAME = "FileUploadDropzone";
const TRIGGER_NAME = "FileUploadTrigger";
const LIST_NAME = "FileUploadList";
const ITEM_NAME = "FileUploadItem";
const ITEM_PREVIEW_NAME = "FileUploadItemPreview";
const ITEM_METADATA_NAME = "FileUploadItemMetadata";
const ITEM_PROGRESS_NAME = "FileUploadItemProgress";
const ITEM_DELETE_NAME = "FileUploadItemDelete";
const CLEAR_NAME = "FileUploadClear";

function formatAcceptHint(types: string[]): string {
  const labels = types.map((t) => {
    if (t.endsWith("/*")) return `${t.replace("/*", "")} files`;
    if (t.startsWith(".")) return t;
    return t;
  });
  if (labels.length === 1) return labels[0]!;
  const last = labels.at(-1);
  return `${labels.slice(0, -1).join(", ")} or ${last}`;
}

function getFileIcon(file: File) {
  const type = file.type;
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";

  if (type.startsWith("video/")) {
    return <FileVideoIcon />;
  }

  if (type.startsWith("audio/")) {
    return <FileAudioIcon />;
  }

  if (
    type.startsWith("text/") ||
    ["txt", "md", "rtf", "pdf"].includes(extension)
  ) {
    return <FileTextIcon />;
  }

  if (
    [
      "html",
      "css",
      "js",
      "jsx",
      "ts",
      "tsx",
      "json",
      "xml",
      "php",
      "py",
      "rb",
      "java",
      "c",
      "cpp",
      "cs",
    ].includes(extension)
  ) {
    return <FileCodeIcon />;
  }

  if (["zip", "rar", "7z", "tar", "gz", "bz2"].includes(extension)) {
    return <FileArchiveIcon />;
  }

  if (
    ["exe", "msi", "app", "apk", "deb", "rpm"].includes(extension) ||
    type.startsWith("application/")
  ) {
    return <FileCogIcon />;
  }

  return <FileIcon />;
}

interface FileState {
  error?: string;
  file: File;
  progress: number;
  status: "idle" | "uploading" | "error" | "success";
}

interface StoreState {
  dragOver: boolean;
  files: Map<File, FileState>;
  invalid: boolean;
  rejections: Array<{ file: File; message: string }>;
}

type StoreAction =
  | { type: "ADD_FILES"; files: File[] }
  | { type: "SET_FILES"; files: File[] }
  | { type: "SET_PROGRESS"; file: File; progress: number }
  | { type: "SET_SUCCESS"; file: File }
  | { type: "SET_ERROR"; file: File; error: string }
  | { type: "REMOVE_FILE"; file: File }
  | { type: "SET_DRAG_OVER"; dragOver: boolean }
  | {
      type: "SET_INVALID";
      invalid: boolean;
      rejections?: Array<{ file: File; message: string }>;
    }
  | { type: "CLEAR" };

type Store = {
  getState: () => StoreState;
  dispatch: (action: StoreAction) => void;
  subscribe: (listener: () => void) => () => void;
};

const StoreContext = createContext<Store | null>(null);

function useStoreContext(consumerName: string) {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

export function useFileUpload<T>(selector: (state: StoreState) => T): T {
  const store = useStoreContext("useFileUpload");

  const lastValueRef = useLazyRef<{ value: T; state: StoreState } | null>(
    () => null
  );

  const getSnapshot = () => {
    const state = store.getState();
    const prevValue = lastValueRef.current;

    if (prevValue && prevValue.state === state) {
      return prevValue.value;
    }

    const nextValue = selector(state);
    lastValueRef.current = { state, value: nextValue };
    return nextValue;
  };

  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}

interface FileUploadContextValue {
  disabled: boolean;
  dropzoneId: string;
  inputId: string;
  inputRef: RefObject<HTMLInputElement | null>;
  labelId: string;
  listId: string;
  urlCache: WeakMap<File, string>;
}

const FileUploadContext = createContext<FileUploadContextValue | null>(null);

function useFileUploadContext(consumerName: string) {
  const context = useContext(FileUploadContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}
export interface FileUploadProps
  extends Omit<
    ComponentProps<"div"> & useRender.ComponentProps<"div">,
    "defaultValue" | "onChange"
  > {
  accept?: string;
  defaultValue?: File[];
  disabled?: boolean;
  invalid?: boolean;
  label?: string;
  maxFiles?: number;
  maxSize?: number;
  multiple?: boolean;
  name?: string;
  onAccept?: (files: File[]) => void;
  onFileAccept?: (file: File) => void;
  onFileReject?: (file: File, message: string) => void;
  onFileValidate?: (file: File) => string | null | undefined;
  onUpload?: (
    files: File[],
    options: {
      onProgress: (file: File, progress: number) => void;
      onSuccess: (file: File) => void;
      onError: (file: File, error: Error) => void;
    }
  ) => Promise<void> | void;
  onValueChange?: (files: File[]) => void;
  required?: boolean;
  value?: File[];
}

export function FileUpload(props: FileUploadProps) {
  const {
    value,
    defaultValue,
    onValueChange,
    onAccept,
    onFileAccept,
    onFileReject,
    onFileValidate,
    onUpload,
    accept,
    maxFiles,
    maxSize,
    label,
    name,
    render,
    disabled = false,
    invalid = false,
    multiple = false,
    required = false,
    children,
    className,
    ...rootProps
  } = props;

  const inputId = useId();
  const dropzoneId = useId();
  const listId = useId();
  const labelId = useId();

  const listeners = useLazyRef(() => new Set<() => void>()).current;
  const files = useLazyRef<Map<File, FileState>>(() => new Map()).current;
  const urlCache = useLazyRef(() => new WeakMap<File, string>()).current;
  const inputRef = useRef<HTMLInputElement>(null);
  const invalidTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isControlled = value !== undefined;
  const maxSizeBytes =
    maxSize === undefined ? undefined : maxSize * 1024 * 1024;

  const propsRef = useAsRef({
    onAccept,
    onFileAccept,
    onFileReject,
    onFileValidate,
    onUpload,
    onValueChange,
  });

  // kept: store identity must stay stable across renders; closure holds reducer state
  const store = useMemo<Store>(() => {
    let state: StoreState = {
      dragOver: false,
      files,
      invalid,
      rejections: [],
    };

    function reducer(state: StoreState, action: StoreAction): StoreState {
      switch (action.type) {
        case "ADD_FILES": {
          for (const file of action.files) {
            files.set(file, {
              file,
              progress: 0,
              status: "idle",
            });
          }

          if (propsRef.current.onValueChange) {
            const fileList = Array.from(files.values()).map(
              (fileState) => fileState.file
            );
            propsRef.current.onValueChange(fileList);
          }
          return { ...state, files };
        }

        case "SET_FILES": {
          const newFileSet = new Set(action.files);
          for (const existingFile of files.keys()) {
            if (!newFileSet.has(existingFile)) {
              files.delete(existingFile);
            }
          }

          for (const file of action.files) {
            const existingState = files.get(file);
            if (!existingState) {
              files.set(file, {
                file,
                progress: 0,
                status: "idle",
              });
            }
          }
          return { ...state, files };
        }

        case "SET_PROGRESS": {
          const fileState = files.get(action.file);
          if (fileState) {
            files.set(action.file, {
              ...fileState,
              progress: action.progress,
              status: "uploading",
            });
          }
          return { ...state, files };
        }

        case "SET_SUCCESS": {
          const fileState = files.get(action.file);
          if (fileState) {
            files.set(action.file, {
              ...fileState,
              progress: 100,
              status: "success",
            });
          }
          return { ...state, files };
        }

        case "SET_ERROR": {
          const fileState = files.get(action.file);
          if (fileState) {
            files.set(action.file, {
              ...fileState,
              error: action.error,
              status: "error",
            });
          }
          return { ...state, files };
        }

        case "REMOVE_FILE": {
          const cachedUrl = urlCache.get(action.file);
          if (cachedUrl) {
            URL.revokeObjectURL(cachedUrl);
            urlCache.delete(action.file);
          }

          files.delete(action.file);

          if (propsRef.current.onValueChange) {
            const fileList = Array.from(files.values()).map(
              (fileState) => fileState.file
            );
            propsRef.current.onValueChange(fileList);
          }
          return { ...state, files };
        }

        case "SET_DRAG_OVER": {
          return { ...state, dragOver: action.dragOver };
        }

        case "SET_INVALID": {
          const next: StoreState = { ...state, invalid: action.invalid };
          if (!action.invalid) {
            next.rejections = [];
          } else if (action.rejections !== undefined) {
            next.rejections = action.rejections;
          }
          return next;
        }

        case "CLEAR": {
          for (const file of files.keys()) {
            const cachedUrl = urlCache.get(file);
            if (cachedUrl) {
              URL.revokeObjectURL(cachedUrl);
              urlCache.delete(file);
            }
          }

          files.clear();
          if (propsRef.current.onValueChange) {
            propsRef.current.onValueChange([]);
          }
          return { ...state, files, invalid: false, rejections: [] };
        }

        default:
          return state;
      }
    }

    return {
      dispatch: (action) => {
        state = reducer(state, action);
        for (const listener of listeners) {
          listener();
        }
      },
      getState: () => state,
      subscribe: (listener) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
    };
  }, [listeners, files, propsRef, urlCache, invalid]);

  useEffect(() => {
    store.dispatch({ invalid, type: "SET_INVALID" });
  }, [invalid, store]);

  const acceptTypes = accept?.split(",").map((t) => t.trim()) ?? null;

  const onProgress = useLazyRef(() => {
    let frame = 0;
    return (file: File, progress: number) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        store.dispatch({
          file,
          progress: Math.min(Math.max(0, progress), 100),
          type: "SET_PROGRESS",
        });
      });
    };
  }).current;

  useEffect(() => {
    if (isControlled) {
      store.dispatch({ files: value, type: "SET_FILES" });
    } else if (
      defaultValue &&
      defaultValue.length > 0 &&
      !store.getState().files.size
    ) {
      store.dispatch({ files: defaultValue, type: "SET_FILES" });
    }
  }, [value, defaultValue, isControlled, store]);

  useEffect(
    () => () => {
      for (const file of files.keys()) {
        const cachedUrl = urlCache.get(file);
        if (cachedUrl) {
          URL.revokeObjectURL(cachedUrl);
        }
      }
      if (invalidTimeoutRef.current) {
        clearTimeout(invalidTimeoutRef.current);
        invalidTimeoutRef.current = null;
      }
    },
    [files, urlCache]
  );

  const onFilesUpload = async (files: File[]) => {
    for (const file of files) {
      store.dispatch({ file, progress: 0, type: "SET_PROGRESS" });
    }

    if (!propsRef.current.onUpload) {
      for (const file of files) {
        store.dispatch({ file, type: "SET_SUCCESS" });
      }
      return;
    }

    const uploadResult = propsRef.current.onUpload(files, {
      onError: (file, error) => {
        store.dispatch({
          error: error.message ?? "Upload failed",
          file,
          type: "SET_ERROR",
        });
      },
      onProgress,
      onSuccess: (file) => {
        store.dispatch({ file, type: "SET_SUCCESS" });
      },
    });

    if (!(uploadResult instanceof Promise)) return;

    const { error } = await tryCatch(uploadResult);
    if (!error) return;

    const errorMessage =
      error instanceof Error ? error.message : "Upload failed";
    for (const file of files) {
      store.dispatch({
        error: errorMessage,
        file,
        type: "SET_ERROR",
      });
    }
  };

  const onFilesChange = (originalFiles: File[]) => {
    if (disabled) return;

    let filesToProcess = [...originalFiles];
    let invalid = false;
    const allRejections: Array<{ file: File; message: string }> = [];

    if (maxFiles) {
      const currentCount = store.getState().files.size;
      const remainingSlotCount = Math.max(0, maxFiles - currentCount);

      if (remainingSlotCount < filesToProcess.length) {
        const rejectedFiles = filesToProcess.slice(remainingSlotCount);
        invalid = true;

        filesToProcess = filesToProcess.slice(0, remainingSlotCount);

        for (const file of rejectedFiles) {
          let rejectionMessage = `Limit reached — max ${maxFiles} ${maxFiles === 1 ? "file" : "files"}`;

          if (propsRef.current.onFileValidate) {
            const validationMessage = propsRef.current.onFileValidate(file);
            if (validationMessage) {
              rejectionMessage = validationMessage;
            }
          }

          allRejections.push({ file, message: rejectionMessage });
          propsRef.current.onFileReject?.(file, rejectionMessage);
        }
      }
    }

    const acceptedFiles: File[] = [];
    const rejectedFiles: { file: File; message: string }[] = [];

    for (const file of filesToProcess) {
      let rejected = false;
      let rejectionMessage = "";

      if (propsRef.current.onFileValidate) {
        const validationMessage = propsRef.current.onFileValidate(file);
        if (validationMessage) {
          rejectionMessage = validationMessage;
          propsRef.current.onFileReject?.(file, rejectionMessage);
          rejected = true;
          invalid = true;
          continue;
        }
      }

      if (acceptTypes) {
        // UX-only: `file.type` is browser-reported (spoofable) and the extension
        // comes from the filename. Server MUST re-validate via magic bytes before
        // persisting — this check is not a security boundary.
        const fileType = file.type;
        const fileExtension = `.${file.name.split(".").pop()}`;

        if (
          !acceptTypes.some(
            (type) =>
              type === fileType ||
              type === fileExtension ||
              (type.includes("/*") &&
                fileType.startsWith(type.replace("/*", "/")))
          )
        ) {
          rejectionMessage = `Only ${formatAcceptHint(acceptTypes)} accepted`;
          propsRef.current.onFileReject?.(file, rejectionMessage);
          rejected = true;
          invalid = true;
        }
      }

      if (maxSizeBytes && file.size > maxSizeBytes) {
        rejectionMessage = `File too large — max ${maxSize}MB`;
        propsRef.current.onFileReject?.(file, rejectionMessage);
        rejected = true;
        invalid = true;
      }

      if (rejected) {
        allRejections.push({ file, message: rejectionMessage });
        rejectedFiles.push({ file, message: rejectionMessage });
      } else {
        acceptedFiles.push(file);
      }
    }

    if (invalid) {
      store.dispatch({
        invalid: true,
        rejections: allRejections,
        type: "SET_INVALID",
      });
      if (invalidTimeoutRef.current) {
        clearTimeout(invalidTimeoutRef.current);
      }
      invalidTimeoutRef.current = setTimeout(() => {
        invalidTimeoutRef.current = null;
        store.dispatch({ invalid: false, type: "SET_INVALID" });
      }, 2000);
    }

    if (acceptedFiles.length > 0) {
      store.dispatch({ files: acceptedFiles, type: "ADD_FILES" });

      if (isControlled && propsRef.current.onValueChange) {
        const currentFiles = Array.from(store.getState().files.values()).map(
          (f) => f.file
        );
        propsRef.current.onValueChange([...currentFiles]);
      }

      if (propsRef.current.onAccept) {
        propsRef.current.onAccept(acceptedFiles);
      }

      for (const file of acceptedFiles) {
        propsRef.current.onFileAccept?.(file);
      }

      if (propsRef.current.onUpload) {
        requestAnimationFrame(() => {
          onFilesUpload(acceptedFiles);
        });
      }
    }
  };

  const onInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    onFilesChange(files);
    event.target.value = "";
  };

  const contextValue: FileUploadContextValue = {
    disabled,
    dropzoneId,
    inputId,
    inputRef,
    labelId,
    listId,
    urlCache,
  };

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        children: (
          <>
            {children}
            <input
              accept={accept}
              aria-describedby={dropzoneId}
              aria-labelledby={labelId}
              className="sr-only"
              disabled={disabled}
              id={inputId}
              multiple={multiple}
              name={name}
              onChange={onInputChange}
              ref={inputRef}
              required={required}
              tabIndex={-1}
              type="file"
            />
            <div className="sr-only" id={labelId}>
              {label ?? "File upload"}
            </div>
          </>
        ),
        className: cn("relative flex flex-col gap-2", className),
      },
      rootProps
    ),
    render,
    state: {
      disabled: disabled ? "" : undefined,
      slot: "file-upload",
    },
  });

  return (
    <StoreContext.Provider value={store}>
      <FileUploadContext.Provider value={contextValue}>
        {element}
      </FileUploadContext.Provider>
    </StoreContext.Provider>
  );
}

interface FileUploadDropzoneProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {}
export function FileUploadDropzone(props: FileUploadDropzoneProps) {
  const {
    render,
    className,
    onClick: onClickProp,
    onDragOver: onDragOverProp,
    onDragEnter: onDragEnterProp,
    onDragLeave: onDragLeaveProp,
    onDrop: onDropProp,
    onPaste: onPasteProp,
    onKeyDown: onKeyDownProp,
    ...dropzoneProps
  } = props;

  const context = useFileUploadContext(DROPZONE_NAME);
  const store = useStoreContext(DROPZONE_NAME);
  const dragOver = useFileUpload((state) => state.dragOver);
  const invalid = useFileUpload((state) => state.invalid);

  const propsRef = useAsRef({
    onClick: onClickProp,
    onDragEnter: onDragEnterProp,
    onDragLeave: onDragLeaveProp,
    onDragOver: onDragOverProp,
    onDrop: onDropProp,
    onKeyDown: onKeyDownProp,
    onPaste: onPasteProp,
  });

  const onClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    propsRef.current.onClick?.(event);

    if (event.defaultPrevented) return;

    const target = event.target;

    const isFromTrigger =
      target instanceof HTMLElement &&
      target.closest('[data-slot="file-upload-trigger"]');

    if (!isFromTrigger) {
      context.inputRef.current?.click();
    }
  };

  const onDragOver = (event: ReactDragEvent<HTMLDivElement>) => {
    propsRef.current.onDragOver?.(event);

    if (event.defaultPrevented) return;

    event.preventDefault();
    store.dispatch({ dragOver: true, type: "SET_DRAG_OVER" });
  };

  const onDragEnter = (event: ReactDragEvent<HTMLDivElement>) => {
    propsRef.current.onDragEnter?.(event);

    if (event.defaultPrevented) return;

    event.preventDefault();
    store.dispatch({ dragOver: true, type: "SET_DRAG_OVER" });
  };

  const onDragLeave = (event: ReactDragEvent<HTMLDivElement>) => {
    propsRef.current.onDragLeave?.(event);

    if (event.defaultPrevented) return;

    const relatedTarget = event.relatedTarget;
    if (
      relatedTarget &&
      relatedTarget instanceof Node &&
      event.currentTarget.contains(relatedTarget)
    ) {
      return;
    }

    event.preventDefault();
    store.dispatch({ dragOver: false, type: "SET_DRAG_OVER" });
  };

  const onDrop = (event: ReactDragEvent<HTMLDivElement>) => {
    propsRef.current.onDrop?.(event);

    if (event.defaultPrevented) return;

    event.preventDefault();
    store.dispatch({ dragOver: false, type: "SET_DRAG_OVER" });

    const files = Array.from(event.dataTransfer.files);
    const inputElement = context.inputRef.current;
    if (!inputElement) return;

    const dataTransfer = new DataTransfer();
    for (const file of files) {
      dataTransfer.items.add(file);
    }

    inputElement.files = dataTransfer.files;
    inputElement.dispatchEvent(new Event("change", { bubbles: true }));
  };

  const onPaste = (event: ReactClipboardEvent<HTMLDivElement>) => {
    propsRef.current.onPaste?.(event);

    if (event.defaultPrevented) return;

    event.preventDefault();
    store.dispatch({ dragOver: false, type: "SET_DRAG_OVER" });

    const items = event.clipboardData?.items;
    if (!items) return;

    const files: File[] = [];
    for (const item of items) {
      if (item.kind === "file") {
        const file = item.getAsFile();
        if (file) {
          files.push(file);
        }
      }
    }

    if (files.length === 0) return;

    const inputElement = context.inputRef.current;
    if (!inputElement) return;

    const dataTransfer = new DataTransfer();
    for (const file of files) {
      dataTransfer.items.add(file);
    }

    inputElement.files = dataTransfer.files;
    inputElement.dispatchEvent(new Event("change", { bubbles: true }));
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    propsRef.current.onKeyDown?.(event);

    if (
      !event.defaultPrevented &&
      (event.key === "Enter" || event.key === " ")
    ) {
      event.preventDefault();
      context.inputRef.current?.click();
    }
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-controls": `${context.inputId} ${context.listId}`,
        "aria-disabled": context.disabled,
        "aria-invalid": invalid,
        className: cn(
          // Layout & Size
          "relative flex select-none flex-col items-center justify-center gap-2 p-6",
          // Shape & Border
          "rounded-lg border-2 border-dashed outline-none",
          // Transitions
          "transition-colors",
          // Hover state
          "hover:bg-accent/30",
          // Focus state
          "focus-visible:focus-ring focus-visible:border-ring",
          // Dragging state
          "data-dragging:border-primary/30 data-dragging:bg-accent/30",
          // Invalid state — wrapper sets aria-invalid + data-invalid; ancestor data-[invalid=true] also bubbles
          "in-data-[invalid=true]:error-state aria-invalid:error-state data-invalid:error-state",
          // Disabled state
          "data-disabled:disabled-state",
          className
        ),
        id: context.dropzoneId,
        onClick,
        onDragEnter,
        onDragLeave,
        onDragOver,
        onDrop,
        onKeyDown,
        onPaste,
        role: "region",
        tabIndex: context.disabled ? undefined : 0,
      },
      dropzoneProps
    ),
    render,
    state: {
      disabled: context.disabled ? "" : undefined,
      dragging: dragOver ? "" : undefined,
      invalid: invalid ? "" : undefined,
      slot: "file-upload-dropzone",
    },
  });
}

interface FileUploadDropzoneContentProps extends ComponentProps<"div"> {}
export function FileUploadDropzoneContent({
  className,
  ...props
}: FileUploadDropzoneContentProps) {
  return (
    <div
      className={cn("flex flex-col items-center gap-1 text-center", className)}
      {...props}
    />
  );
}

interface FileUploadDropzoneIconProps extends ComponentProps<"div"> {}
export function FileUploadDropzoneIcon({
  className,
  children,
  ...props
}: FileUploadDropzoneIconProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full border p-2.5",
        "[&>svg]:size-6 [&>svg]:text-muted-foreground",
        className
      )}
      {...props}
    >
      {children ?? <UploadIcon />}
    </div>
  );
}

interface FileUploadDropzoneTitleProps extends ComponentProps<"p"> {}
export function FileUploadDropzoneTitle({
  className,
  ...props
}: FileUploadDropzoneTitleProps) {
  return <p className={cn("font-medium text-sm", className)} {...props} />;
}

interface FileUploadDropzoneDescriptionProps extends ComponentProps<"p"> {}
export function FileUploadDropzoneDescription({
  className,
  ...props
}: FileUploadDropzoneDescriptionProps) {
  return (
    <p className={cn("text-muted-foreground text-xs", className)} {...props} />
  );
}

interface FileUploadTriggerProps
  extends ComponentProps<"button">,
    useRender.ComponentProps<"button"> {}
export function FileUploadTrigger(props: FileUploadTriggerProps) {
  const { render, onClick: onClickProp, ...triggerProps } = props;

  const context = useFileUploadContext(TRIGGER_NAME);

  const propsRef = useAsRef({
    onClick: onClickProp,
  });

  const onClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    propsRef.current.onClick?.(event);

    if (event.defaultPrevented) return;

    context.inputRef.current?.click();
  };

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        "aria-controls": context.inputId,
        disabled: context.disabled,
        onClick,
        type: "button",
      },
      triggerProps
    ),
    render,
    state: {
      disabled: context.disabled ? "" : undefined,
      slot: "file-upload-trigger",
    },
  });
}

interface FileUploadListProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  forceMount?: boolean;
  orientation?: Orientation;
}
export function FileUploadList(props: FileUploadListProps) {
  const {
    className,
    orientation = "vertical",
    render,
    forceMount,
    ...listProps
  } = props;

  const context = useFileUploadContext(LIST_NAME);
  const fileCount = useFileUpload((state) => state.files.size);
  const shouldRender = forceMount || fileCount > 0;

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-orientation": orientation,
        className: cn(
          // Layout
          "flex flex-col gap-2",
          // Animation
          "data-[state=inactive]:fade-out-0 data-[state=active]:fade-in-0 data-[state=inactive]:slide-out-to-top-2 data-[state=active]:slide-in-from-top-2 data-[state=active]:animate-in data-[state=inactive]:animate-out",
          // Orientation
          orientation === "horizontal" &&
            "-mx-1 flex-row overflow-x-auto p-1 pb-0",
          className
        ),
        id: context.listId,
        role: "list",
      },
      listProps
    ),
    render,
    state: {
      orientation,
      slot: "file-upload-list",
      state: shouldRender ? "active" : "inactive",
    },
  });

  if (!shouldRender) return null;

  return element;
}

interface FileUploadItemContextValue {
  fileState: FileState | undefined;
  id: string;
  messageId: string;
  nameId: string;
  sizeId: string;
  statusId: string;
}

const FileUploadItemContext = createContext<FileUploadItemContextValue | null>(
  null
);

function useFileUploadItemContext(consumerName: string) {
  const context = useContext(FileUploadItemContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ITEM_NAME}\``);
  }
  return context;
}

interface FileUploadItemProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  value: File;
}
export function FileUploadItem(props: FileUploadItemProps) {
  const { value, render, className, ...itemProps } = props;

  const id = useId();
  const statusId = `${id}-status`;
  const nameId = `${id}-name`;
  const sizeId = `${id}-size`;
  const messageId = `${id}-message`;

  const fileState = useFileUpload((state) => state.files.get(value));
  const fileCount = useFileUpload((state) => state.files.size);
  const fileIndex = useFileUpload((state) => {
    const files = Array.from(state.files.keys());
    return files.indexOf(value) + 1;
  });

  const itemContext = {
    fileState,
    id,
    messageId,
    nameId,
    sizeId,
    statusId,
  };

  const statusText = fileState?.error
    ? `Error: ${fileState.error}`
    : fileState?.status === "uploading"
      ? `Uploading: ${fileState.progress}% complete`
      : fileState?.status === "success"
        ? "Upload complete"
        : "Ready to upload";

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-describedby": `${nameId} ${sizeId} ${statusId} ${
          fileState?.error ? messageId : ""
        }`,
        "aria-labelledby": nameId,
        "aria-posinset": fileIndex,
        "aria-setsize": fileCount,
        children: (
          <>
            {props.children}
            <span className="sr-only" id={statusId}>
              {statusText}
            </span>
          </>
        ),
        className: cn(
          "relative flex items-center gap-2.5 rounded-md border p-3",
          className
        ),
        id,
        role: "listitem",
      },
      itemProps
    ),
    render,
    state: {
      slot: "file-upload-item",
    },
  });

  if (!fileState) return null;

  return (
    <FileUploadItemContext.Provider value={itemContext}>
      {element}
    </FileUploadItemContext.Provider>
  );
}

interface FileUploadItemPreviewProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  previewRender?: (file: File, fallback: () => ReactNode) => ReactNode;
}
export function FileUploadItemPreview(props: FileUploadItemPreviewProps) {
  const { previewRender, render, children, className, ...previewProps } = props;

  const itemContext = useFileUploadItemContext(ITEM_PREVIEW_NAME);
  const context = useFileUploadContext(ITEM_PREVIEW_NAME);

  const getDefaultRender = (file: File) => {
    if (itemContext.fileState?.file.type.startsWith("image/")) {
      let url = context.urlCache.get(file);
      if (!url) {
        url = URL.createObjectURL(file);
        context.urlCache.set(file, url);
      }

      return (
        // biome-ignore lint/performance/noImgElement: dynamic file URLs from user uploads don't work well with Next.js Image optimization
        // biome-ignore lint/correctness/useImageSize:  dynamic file URLs from user uploads don't work well with Next.js Image optimization
        <img alt={file.name} className="size-full object-cover" src={url} />
      );
    }

    return getFileIcon(file);
  };

  const onPreviewRender = (file: File) => {
    if (previewRender) {
      return previewRender(file, () => getDefaultRender(file));
    }

    return getDefaultRender(file);
  };

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-labelledby": itemContext.nameId,
        children: itemContext.fileState ? (
          <>
            {onPreviewRender(itemContext.fileState.file)}
            {children}
          </>
        ) : null,
        className: cn(
          "relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-inherit bg-accent/50 [&>svg]:size-10",
          className
        ),
      },
      previewProps
    ),
    render,
    state: {
      slot: "file-upload-preview",
    },
  });

  if (!itemContext.fileState) return null;

  return element;
}

interface FileUploadItemMetadataProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  size?: "default" | "sm";
}
export function FileUploadItemMetadata(props: FileUploadItemMetadataProps) {
  const {
    render,
    size = "default",
    children,
    className,
    ...metadataProps
  } = props;

  const itemContext = useFileUploadItemContext(ITEM_METADATA_NAME);

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        children: children ?? (
          <>
            <span
              className={cn(
                // Layout
                "truncate",
                // Typography
                "font-medium text-sm",
                size === "sm" && "font-normal text-xs leading-snug"
              )}
              id={itemContext.nameId}
            >
              {itemContext.fileState?.file.name}
            </span>
            <span
              className={cn(
                // Layout
                "truncate",
                // Typography
                "text-muted-foreground text-xs",
                size === "sm" && "text-2xs leading-snug"
              )}
              id={itemContext.sizeId}
            >
              {itemContext.fileState
                ? formatBytes(itemContext.fileState.file.size)
                : ""}
            </span>
            {itemContext.fileState?.error && (
              <span
                className="text-destructive text-xs"
                id={itemContext.messageId}
              >
                {itemContext.fileState.error}
              </span>
            )}
          </>
        ),
        className: cn("flex min-w-0 flex-1 flex-col", className),
      },
      metadataProps
    ),
    render,
    state: {
      slot: "file-upload-metadata",
    },
  });

  if (!itemContext.fileState) return null;

  return element;
}
interface FileUploadItemProgressProps
  extends ComponentProps<"div">,
    useRender.ComponentProps<"div"> {
  forceMount?: boolean;
  size?: number;
  variant?: "linear" | "circular" | "fill";
}
export function FileUploadItemProgress(props: FileUploadItemProgressProps) {
  const {
    variant = "linear",
    size = 40,
    render,
    forceMount,
    className,
    ...progressProps
  } = props;

  const itemContext = useFileUploadItemContext(ITEM_PROGRESS_NAME);

  const shouldRender =
    forceMount ||
    (itemContext.fileState?.progress !== 100 &&
      itemContext.fileState?.progress !== undefined);

  let elementProps: ComponentProps<"div"> & {
    children?: ReactNode;
  };

  if (variant === "circular") {
    const circumference = 2 * Math.PI * ((size - 4) / 2);
    const strokeDashoffset = itemContext.fileState
      ? circumference - (itemContext.fileState.progress / 100) * circumference
      : circumference;

    elementProps = {
      "aria-labelledby": itemContext.nameId,
      "aria-valuemax": 100,
      "aria-valuemin": 0,
      "aria-valuenow": itemContext.fileState?.progress ?? 0,
      "aria-valuetext": `${itemContext.fileState?.progress ?? 0}%`,
      children: (
        <svg
          className="-rotate-90 transform"
          fill="none"
          height={size}
          stroke="currentColor"
          viewBox={`0 0 ${size} ${size}`}
          width={size}
        >
          <circle
            className="text-primary/20"
            cx={size / 2}
            cy={size / 2}
            r={(size - 4) / 2}
            strokeWidth="2"
          />
          <circle
            className="text-primary transition-[stroke-dashoffset] duration-300 ease-linear"
            cx={size / 2}
            cy={size / 2}
            r={(size - 4) / 2}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            strokeWidth="2"
          />
        </svg>
      ),
      className: cn(
        "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
        className
      ),
      role: "progressbar",
    };
  } else if (variant === "fill") {
    const progressPercentage = itemContext.fileState?.progress ?? 0;
    const topInset = 100 - progressPercentage;

    elementProps = {
      "aria-labelledby": itemContext.nameId,
      "aria-valuemax": 100,
      "aria-valuemin": 0,
      "aria-valuenow": progressPercentage,
      "aria-valuetext": `${progressPercentage}%`,
      className: cn(
        "absolute inset-0 bg-primary/50 transition-[clip-path] duration-300 ease-linear",
        className
      ),
      role: "progressbar",
      style: {
        clipPath: `inset(${topInset}% 0% 0% 0%)`,
      },
    };
  } else {
    elementProps = {
      "aria-labelledby": itemContext.nameId,
      "aria-valuemax": 100,
      "aria-valuemin": 0,
      "aria-valuenow": itemContext.fileState?.progress ?? 0,
      "aria-valuetext": `${itemContext.fileState?.progress ?? 0}%`,
      children: (
        <div
          className="h-full w-full flex-1 bg-primary transition-transform duration-300 ease-linear"
          style={{
            transform: `translateX(-${100 - (itemContext.fileState?.progress ?? 0)}%)`,
          }}
        />
      ),
      className: cn(
        "relative h-1.5 w-full overflow-hidden rounded-full bg-primary/20",
        className
      ),
      role: "progressbar",
    };
  }

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(elementProps, progressProps),
    render,
    state: {
      slot: "file-upload-progress",
      variant,
    },
  });

  if (!(itemContext.fileState && shouldRender)) return null;

  return element;
}

interface FileUploadItemDeleteProps
  extends ComponentProps<"button">,
    useRender.ComponentProps<"button"> {}
export function FileUploadItemDelete(props: FileUploadItemDeleteProps) {
  const { render, onClick: onClickProp, ...deleteProps } = props;

  const store = useStoreContext(ITEM_DELETE_NAME);
  const itemContext = useFileUploadItemContext(ITEM_DELETE_NAME);

  const onClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    onClickProp?.(event);

    if (!itemContext.fileState || event.defaultPrevented) return;

    store.dispatch({
      file: itemContext.fileState.file,
      type: "REMOVE_FILE",
    });
  };

  const element = useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        "aria-controls": itemContext.id,
        "aria-describedby": itemContext.nameId,
        onClick,
        type: "button",
      },
      deleteProps
    ),
    render,
    state: {
      slot: "file-upload-item-delete",
    },
  });

  if (!itemContext.fileState) return null;

  return element;
}

interface FileUploadClearProps
  extends ComponentProps<"button">,
    useRender.ComponentProps<"button"> {
  forceMount?: boolean;
}
export function FileUploadClear(props: FileUploadClearProps) {
  const {
    render,
    forceMount,
    disabled,
    onClick: onClickProp,
    ...clearProps
  } = props;

  const context = useFileUploadContext(CLEAR_NAME);
  const store = useStoreContext(CLEAR_NAME);
  const fileCount = useFileUpload((state) => state.files.size);

  const isDisabled = disabled || context.disabled;

  const onClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    onClickProp?.(event);

    if (event.defaultPrevented) return;

    store.dispatch({ type: "CLEAR" });
  };

  const shouldRender = forceMount || fileCount > 0;

  const element = useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        "aria-controls": context.listId,
        disabled: isDisabled,
        onClick,
        type: "button",
      },
      clearProps
    ),
    render,
    state: {
      disabled: isDisabled ? "" : undefined,
      slot: "file-upload-clear",
    },
  });

  if (!shouldRender) return null;

  return element;
}

interface FileUploadDropzoneMessageProps
  extends Omit<ComponentProps<"p">, "children"> {
  variant?: "inline" | "toast";
}
export function FileUploadDropzoneMessage({
  variant = "inline",
  className,
  ...props
}: FileUploadDropzoneMessageProps) {
  const invalid = useFileUpload((s) => s.invalid);
  const rejections = useFileUpload((s) => s.rejections);

  const lastFiredRef = useRef<typeof rejections | null>(null);

  useEffect(() => {
    if (variant !== "toast" || !invalid || rejections.length === 0) return;
    if (lastFiredRef.current === rejections) return;
    lastFiredRef.current = rejections;
    for (const message of [...new Set(rejections.map((r) => r.message))]) {
      toast.error(message);
    }
  }, [variant, invalid, rejections]);

  if (variant === "toast") return null;

  return (
    <FieldError
      className={cn("text-center", className)}
      errors={rejections.map((r) => ({ message: r.message }))}
      {...props}
    />
  );
}
