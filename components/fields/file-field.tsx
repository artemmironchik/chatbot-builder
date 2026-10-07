"use no memo";
"use client";

import { XIcon } from "lucide-react";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import {
  FileUpload,
  FileUploadDropzone,
  FileUploadDropzoneContent,
  FileUploadDropzoneDescription,
  FileUploadDropzoneMessage,
  FileUploadDropzoneTitle,
  FileUploadItem,
  FileUploadItemDelete,
  FileUploadItemMetadata,
  FileUploadItemPreview,
  FileUploadItemProgress,
  FileUploadList,
  type FileUploadProps,
} from "~/ui/file-upload";

import { toFileArray } from "~/utils/files";

import { FieldRoot } from "./field-root";
import type { ControlledKeys, FieldRootProps } from "./types";

export type FileFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<FileUploadProps, ControlledKeys | "invalid"> & {
    showPreview?: boolean;
  };

export function FileField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
>(props: FileFieldProps<TFV, TN>): ReactElement {
  const {
    control,
    name,
    rules,
    shouldUnregister,
    disabled,
    defaultValue,
    label,
    description,
    required,
    orientation,
    classNames,
    showPreview = false,
    multiple = false,
    accept,
    maxFiles,
    ...fileUploadProps
  } = props;

  return (
    <FieldRoot
      classNames={classNames}
      control={control}
      defaultValue={defaultValue}
      description={description}
      disabled={disabled}
      label={label}
      labelStrategy="labelledby"
      name={name}
      orientation={orientation}
      required={required}
      rules={rules}
      shouldUnregister={shouldUnregister}
    >
      {({ field, ariaProps, showError }) => {
        const files = toFileArray(field.value);

        return (
          <FileUpload
            {...fileUploadProps}
            accept={accept}
            disabled={field.disabled}
            invalid={showError}
            maxFiles={multiple ? maxFiles : 1}
            multiple={multiple}
            name={field.name}
            onBlur={field.onBlur}
            onValueChange={(next) => {
              if (multiple) {
                field.onChange(next);
                return;
              }
              field.onChange(next[0] ?? null);
            }}
            ref={field.ref}
            value={files}
          >
            <FileUploadDropzone {...ariaProps}>
              <FileUploadDropzoneContent>
                <FileUploadDropzoneTitle>
                  {multiple
                    ? "Drop files here or click to upload"
                    : "Drop a file here or click to upload"}
                </FileUploadDropzoneTitle>
                {accept && (
                  <FileUploadDropzoneDescription>
                    {accept}
                  </FileUploadDropzoneDescription>
                )}
              </FileUploadDropzoneContent>
              <FileUploadDropzoneMessage />
            </FileUploadDropzone>
            <FileUploadList>
              {files.map((file) => (
                <FileUploadItem key={`${file.name}-${file.size}`} value={file}>
                  {showPreview && <FileUploadItemPreview />}
                  <FileUploadItemMetadata />
                  <FileUploadItemProgress />
                  <FileUploadItemDelete
                    aria-label={`Remove ${file.name}`}
                    className="ml-auto text-muted-foreground hover:text-foreground"
                  >
                    <XIcon aria-hidden="true" className="size-3.5" />
                  </FileUploadItemDelete>
                </FileUploadItem>
              ))}
            </FileUploadList>
          </FileUpload>
        );
      }}
    </FieldRoot>
  );
}
