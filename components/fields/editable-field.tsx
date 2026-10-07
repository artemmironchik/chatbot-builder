"use client";

import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { FieldRoot } from "~/components/fields/field-root";
import type { ControlledKeys, FieldRootProps } from "~/components/fields/types";

import {
  Editable,
  EditableArea,
  EditableInput,
  EditablePreview,
  type EditableProps,
} from "~/ui/editable";

/**
 * For a custom inner layout, compose your own field with `FieldRoot`
 * from `~/components/fields/field-root` instead of overriding children.
 */
export type EditableFieldProps<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
> = Omit<FieldRootProps<TFV, TN>, "children"> &
  Omit<EditableProps, ControlledKeys | "children">;

export function EditableField<
  TFV extends FieldValues = FieldValues,
  TN extends FieldPath<TFV> = FieldPath<TFV>,
>(props: EditableFieldProps<TFV, TN>): ReactElement {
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
    ...editableProps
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
      {({ field, ariaProps }) => (
        <Editable
          {...editableProps}
          disabled={field.disabled}
          name={field.name}
          onValueChange={field.onChange}
          value={field.value ?? ""}
        >
          <EditableArea>
            <EditablePreview />
            <EditableInput
              onBlur={field.onBlur}
              ref={field.ref}
              {...ariaProps}
            />
          </EditableArea>
        </Editable>
      )}
    </FieldRoot>
  );
}
