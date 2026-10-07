"use client";
import type { RowData } from "@tanstack/react-table";
import {
  type DragEvent as ReactDragEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type {
  DataGridCellProps,
  FileCellData,
} from "~/components/data/grid/types";
import { getCellKey } from "~/components/data/grid/utils";

import { toast } from "~/ui/toast-helpers";

interface UseFileCellActionsParams<TData extends RowData> {
  cell: DataGridCellProps<TData>["cell"];
  columnId: string;
  containerRef: RefObject<HTMLDivElement | null>;
  isEditing: boolean;
  isFocused: boolean;
  readOnly: boolean | undefined;
  rowIndex: number;
  tableMeta: DataGridCellProps<TData>["tableMeta"];
}

export function useFileCellActions<TData extends RowData>({
  cell,
  tableMeta,
  rowIndex,
  columnId,
  isEditing,
  isFocused,
  readOnly,
  containerRef,
}: UseFileCellActionsParams<TData>) {
  // React Compiler opt-out (Pattern 2): interior-mutability via
  // prevCellKeyRef / prevCellValueRef + handlers wired into TanStack tableMeta
  // (5 useMemo/useCallback sites below are intentional — Compiler would
  // mis-cache reads through the refs)
  "use no memo";

  const cellValue = useMemo(
    () => (cell.getValue() as FileCellData[]) ?? [],
    [cell]
  );

  const cellKey = getCellKey(rowIndex, columnId);
  const prevCellKeyRef = useRef(cellKey);

  const [files, setFiles] = useState<FileCellData[]>(cellValue);
  const [uploadingFiles, setUploadingFiles] = useState<Set<string>>(new Set());
  const [deletingFiles, setDeletingFiles] = useState<Set<string>>(new Set());
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isUploading = uploadingFiles.size > 0;
  const isDeleting = deletingFiles.size > 0;
  const isPending = isUploading || isDeleting;

  const prevCellValueRef = useRef(cellValue);
  const pendingRevokeRef = useRef<FileCellData[] | null>(null);
  if (cellValue !== prevCellValueRef.current) {
    prevCellValueRef.current = cellValue;
    pendingRevokeRef.current = files;
    setFiles(cellValue);
    setError(null);
  }

  useEffect(() => {
    const toRevoke = pendingRevokeRef.current;
    if (!toRevoke) return;
    pendingRevokeRef.current = null;
    for (const file of toRevoke) {
      if (file.url) {
        URL.revokeObjectURL(file.url);
      }
    }
  });

  if (prevCellKeyRef.current !== cellKey) {
    prevCellKeyRef.current = cellKey;
    setError(null);
  }

  const addFiles = useCallback(
    async (newFiles: File[]) => {
      if (readOnly || isPending || newFiles.length === 0) return;
      setError(null);

      const tempFiles = newFiles.map((f) => ({
        id: crypto.randomUUID(),
        name: f.name,
        size: f.size,
        type: f.type,
        url: undefined,
      }));
      const filesWithTemp = [...files, ...tempFiles];
      setFiles(filesWithTemp);

      const uploadingIds = new Set(tempFiles.map((f) => f.id));
      setUploadingFiles(uploadingIds);

      let uploadedFiles: FileCellData[] = [];

      if (tableMeta?.onFilesUpload) {
        try {
          uploadedFiles = await tableMeta.onFilesUpload({
            columnId,
            files: newFiles,
            rowIndex,
          });
        } catch (error) {
          toast.error(
            error instanceof Error
              ? error.message
              : `Failed to upload ${newFiles.length} file${newFiles.length === 1 ? "" : "s"}`
          );
          setFiles((prev) => prev.filter((f) => !uploadingIds.has(f.id)));
          setUploadingFiles(new Set());
          return;
        }
      } else {
        uploadedFiles = newFiles.map((f, i) => ({
          id: tempFiles[i]?.id ?? crypto.randomUUID(),
          name: f.name,
          size: f.size,
          type: f.type,
          url: URL.createObjectURL(f),
        }));
      }

      const uploadedById = new Map<string, FileCellData>();
      for (const [i, tempFile] of tempFiles.entries()) {
        const uploaded = uploadedFiles[i];
        if (uploaded) {
          uploadedById.set(tempFile.id, uploaded);
        }
      }

      const finalFiles = filesWithTemp
        .map((f) => {
          if (uploadingIds.has(f.id)) {
            return uploadedById.get(f.id) ?? f;
          }
          return f;
        })
        .filter((f) => f.url !== undefined);

      setFiles(finalFiles);
      setUploadingFiles(new Set());
      tableMeta?.onDataUpdate?.({ columnId, rowIndex, value: finalFiles });
    },
    [files, tableMeta, rowIndex, columnId, readOnly, isPending]
  );

  const onFileReject = useCallback((_file: File, message: string) => {
    setError(message);
    toast(message);
    setTimeout(() => {
      setError(null);
    }, 2000);
  }, []);

  const removeFile = useCallback(
    async (fileId: string) => {
      if (readOnly || isPending) return;
      setError(null);

      const fileToRemove = files.find((f) => f.id === fileId);
      if (!fileToRemove) return;

      setDeletingFiles((prev) => new Set(prev).add(fileId));

      if (tableMeta?.onFilesDelete) {
        try {
          await tableMeta.onFilesDelete({
            columnId,
            fileIds: [fileId],
            rowIndex,
          });
        } catch (error) {
          toast.error(
            error instanceof Error
              ? error.message
              : `Failed to delete ${fileToRemove.name}`
          );
          setDeletingFiles((prev) => {
            const next = new Set(prev);
            next.delete(fileId);
            return next;
          });
          return;
        }
      }

      if (fileToRemove.url?.startsWith("blob:")) {
        URL.revokeObjectURL(fileToRemove.url);
      }

      const updatedFiles = files.filter((f) => f.id !== fileId);
      setFiles(updatedFiles);
      setDeletingFiles((prev) => {
        const next = new Set(prev);
        next.delete(fileId);
        return next;
      });
      tableMeta?.onDataUpdate?.({ columnId, rowIndex, value: updatedFiles });
    },
    [files, tableMeta, rowIndex, columnId, readOnly, isPending]
  );

  const clearAll = useCallback(async () => {
    if (readOnly || isPending) return;
    setError(null);

    const fileIds = files.map((f) => f.id);
    setDeletingFiles(new Set(fileIds));

    if (tableMeta?.onFilesDelete && files.length > 0) {
      try {
        await tableMeta.onFilesDelete({
          columnId,
          fileIds,
          rowIndex,
        });
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to delete files"
        );
        setDeletingFiles(new Set());
        return;
      }
    }

    for (const file of files) {
      if (file.url?.startsWith("blob:")) {
        URL.revokeObjectURL(file.url);
      }
    }
    setFiles([]);
    setDeletingFiles(new Set());
    tableMeta?.onDataUpdate?.({ columnId, rowIndex, value: [] });
  }, [files, tableMeta, rowIndex, columnId, readOnly, isPending]);

  const onCellDragEnter = useCallback(
    (event: ReactDragEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();
      if (event.dataTransfer.types.includes("Files")) {
        setIsDraggingOver(true);
      }
    },
    []
  );

  const onCellDragLeave = useCallback(
    (event: ReactDragEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();
      const rect = event.currentTarget.getBoundingClientRect();
      const x = event.clientX;
      const y = event.clientY;

      if (
        x <= rect.left ||
        x >= rect.right ||
        y <= rect.top ||
        y >= rect.bottom
      ) {
        setIsDraggingOver(false);
      }
    },
    []
  );

  const onCellDragOver = useCallback(
    (event: ReactDragEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();
    },
    []
  );

  const onCellDrop = useCallback(
    (event: ReactDragEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();
      setIsDraggingOver(false);

      const droppedFiles = Array.from(event.dataTransfer.files);
      if (droppedFiles.length > 0) {
        addFiles(droppedFiles);
      }
    },
    [addFiles]
  );

  const onOpenChange = useCallback(
    (open: boolean) => {
      if (open && !readOnly) {
        setError(null);
        tableMeta?.onCellEditingStart?.(rowIndex, columnId);
      } else {
        setError(null);
        tableMeta?.onCellEditingStop?.();
      }
    },
    [tableMeta, rowIndex, columnId, readOnly]
  );

  const onWrapperKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (isEditing) {
        if (event.key === "Escape") {
          event.preventDefault();
          setFiles(cellValue);
          setError(null);
          tableMeta?.onCellEditingStop?.();
        } else if (event.key === "Tab") {
          event.preventDefault();
          tableMeta?.onCellEditingStop?.({
            direction: event.shiftKey ? "left" : "right",
          });
        }
      } else if (isFocused && event.key === "Enter") {
        event.preventDefault();
        tableMeta?.onCellEditingStart?.(rowIndex, columnId);
      } else if (isFocused && event.key === "Tab") {
        event.preventDefault();
        tableMeta?.onCellEditingStop?.({
          direction: event.shiftKey ? "left" : "right",
        });
      }
    },
    [isEditing, isFocused, cellValue, tableMeta, rowIndex, columnId]
  );

  const filesRef = useRef(files);
  filesRef.current = files;

  useEffect(
    () => () => {
      for (const file of filesRef.current) {
        if (file.url) {
          URL.revokeObjectURL(file.url);
        }
      }
    },
    []
  );

  // Read containerRef height on every render — matches the original inline
  // computation; unstable but preserves behavior verbatim.
  const sideOffset = -(containerRef.current?.clientHeight ?? 0);

  return {
    addFiles,
    clearAll,
    deletingFiles,
    error,
    files,
    isDraggingOver,
    isPending,
    onCellDragEnter,
    onCellDragLeave,
    onCellDragOver,
    onCellDrop,
    onFileReject,
    onOpenChange,
    onWrapperKeyDown,
    removeFile,
    sideOffset,
    uploadingFiles,
  };
}
