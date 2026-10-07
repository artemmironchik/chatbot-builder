"use client";
import type { RowData } from "@tanstack/react-table";
import { UploadIcon, XIcon } from "lucide-react";
import { useRef } from "react";

import { DataGridCellWrapper } from "~/components/data/grid/cell-wrapper";
import { useFileCellActions } from "~/components/data/grid/cells/use-file-cell-actions";
import type { DataGridCellProps } from "~/components/data/grid/types";
import {
  formatFileSize,
  getFileIcon,
  getLineCount,
} from "~/components/data/grid/utils";

import { Badge } from "~/ui/badge";
import { Button } from "~/ui/button";
import { FileUpload, FileUploadDropzone } from "~/ui/file-upload";
import { Popover, PopoverAnchor, PopoverContent } from "~/ui/popover";
import { Skeleton } from "~/ui/skeleton";

import { useBadgeOverflow } from "~/hooks/use-badge-overflow";

import { cn } from "~/lib/cn";

export function FileCell<TData extends RowData>({
  cell,
  tableMeta,
  rowIndex,
  columnId,
  rowHeight,
  isFocused,
  isEditing,
  isSelected,
  isSearchMatch,
  isActiveSearchMatch,
  readOnly,
}: DataGridCellProps<TData>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cellOpts = cell.column.columnDef.meta?.cell;

  const fileCellOpts = cellOpts?.variant === "file" ? cellOpts : null;
  const maxFileSize = fileCellOpts?.maxFileSize ?? 10;
  const maxFiles = fileCellOpts?.maxFiles ?? 10;
  const accept = fileCellOpts?.accept;
  const multiple = fileCellOpts?.multiple ?? false;

  const {
    files,
    uploadingFiles,
    deletingFiles,
    isDraggingOver,
    error,
    isPending,
    sideOffset,
    addFiles,
    onFileReject,
    removeFile,
    clearAll,
    onCellDragEnter,
    onCellDragLeave,
    onCellDragOver,
    onCellDrop,
    onOpenChange,
    onWrapperKeyDown,
  } = useFileCellActions<TData>({
    cell,
    columnId,
    containerRef,
    isEditing,
    isFocused,
    readOnly,
    rowIndex,
    tableMeta,
  });

  const remainingSlots = Math.max(0, maxFiles - files.length);

  const lineCount = getLineCount(rowHeight);

  const { visibleItems: visibleFiles, hiddenCount: hiddenFileCount } =
    useBadgeOverflow({
      cacheKeyPrefix: "file",
      containerRef,
      getLabel: (file) => file.name,
      iconSize: 12,
      items: files,
      lineCount,
      maxWidth: 100,
    });

  return (
    <DataGridCellWrapper<TData>
      cell={cell}
      className={cn({
        "ring-1 ring-primary/90 ring-inset": isDraggingOver,
      })}
      columnId={columnId}
      isActiveSearchMatch={isActiveSearchMatch}
      isEditing={isEditing}
      isFocused={isFocused}
      isSearchMatch={isSearchMatch}
      isSelected={isSelected}
      onDragEnter={onCellDragEnter}
      onDragLeave={onCellDragLeave}
      onDragOver={onCellDragOver}
      onDrop={onCellDrop}
      onKeyDown={onWrapperKeyDown}
      readOnly={readOnly}
      ref={containerRef}
      rowHeight={rowHeight}
      rowIndex={rowIndex}
      tableMeta={tableMeta}
    >
      {isEditing ? (
        <Popover onOpenChange={onOpenChange} open={isEditing}>
          <PopoverAnchor render={<div className="absolute inset-0" />} />
          <PopoverContent
            align="start"
            className="w-100 rounded-none p-0"
            data-grid-cell-editor=""
            sideOffset={sideOffset}
          >
            <FileUpload
              accept={accept}
              className="gap-2 p-3"
              disabled={isPending}
              invalid={!!error}
              maxFiles={remainingSlots}
              maxSize={maxFileSize}
              multiple={multiple}
              onAccept={addFiles}
              onFileReject={onFileReject}
              value={[]}
            >
              <FileUploadDropzone>
                <UploadIcon className="size-8 text-muted-foreground" />
                <div className="text-center text-sm">
                  <p className="font-medium">Drag files here</p>
                  <p className="text-muted-foreground text-xs">
                    or click to browse
                  </p>
                </div>
                <p className="text-muted-foreground text-xs">
                  {maxFileSize
                    ? `Max size: ${maxFileSize}MB${maxFiles ? ` • Max ${maxFiles} files` : ""}`
                    : maxFiles
                      ? `Max ${maxFiles} files`
                      : "Select files to upload"}
                </p>
              </FileUploadDropzone>
              {files.length > 0 && (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-muted-foreground text-xs">
                      {files.length} {files.length === 1 ? "file" : "files"}
                    </p>
                    <Button
                      disabled={isPending}
                      onClick={clearAll}
                      size="xs"
                      type="button"
                      variant="ghost"
                    >
                      Clear all
                    </Button>
                  </div>
                  <div className="max-h-50 space-y-1 overflow-y-auto">
                    {files.map((file) => {
                      const FileIcon = getFileIcon(file.type);
                      const isFileUploading = uploadingFiles.has(file.id);
                      const isFileDeleting = deletingFiles.has(file.id);
                      const isFilePending = isFileUploading || isFileDeleting;

                      return (
                        <div
                          className="flex items-center gap-2 rounded-md border bg-muted/50 px-2 py-1.5 data-pending:opacity-disabled"
                          data-pending={isFilePending ? "" : undefined}
                          key={file.id}
                        >
                          {FileIcon && (
                            <FileIcon className="size-4 shrink-0 text-muted-foreground" />
                          )}
                          <div className="flex-1 overflow-hidden">
                            <p className="truncate text-sm">{file.name}</p>
                            <p className="text-muted-foreground text-xs">
                              {isFileUploading
                                ? "Uploading..."
                                : isFileDeleting
                                  ? "Deleting..."
                                  : formatFileSize(file.size)}
                            </p>
                          </div>
                          <Button
                            aria-label="Remove file"
                            disabled={isPending}
                            onClick={() => removeFile(file.id)}
                            size="xs"
                            type="button"
                            variant="ghost"
                          >
                            <XIcon />
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </FileUpload>
          </PopoverContent>
        </Popover>
      ) : null}
      {isDraggingOver ? (
        <div className="flex items-center justify-center gap-2 text-primary text-sm">
          <UploadIcon className="size-4" />
          <span>Drop files here</span>
        </div>
      ) : files.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1 overflow-hidden">
          {visibleFiles.map((file) => {
            const isUploading = uploadingFiles.has(file.id);

            if (isUploading) {
              return (
                <Skeleton
                  className="h-5 shrink-0 px-1.5"
                  key={file.id}
                  style={{
                    width: `${Math.min(file.name.length * 8 + 30, 100)}px`,
                  }}
                />
              );
            }

            const FileIcon = getFileIcon(file.type);

            return (
              <Badge key={file.id} variant="secondary">
                {FileIcon && <FileIcon />}
                <span className="max-w-25 truncate">{file.name}</span>
              </Badge>
            );
          })}
          {hiddenFileCount > 0 && (
            <Badge variant="outline">+{hiddenFileCount}</Badge>
          )}
        </div>
      ) : null}
    </DataGridCellWrapper>
  );
}
