"use client";

import type { ComponentProps, ReactElement } from "react";
import { useId } from "react";
import {
  FormProvider as _FormProvider,
  Controller,
  type FieldPath,
  type FieldValues,
  type UseFormReturn,
} from "react-hook-form";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldRequiredMarker,
} from "~/ui/field";
import { Form as BaseForm } from "~/ui/form";

import { cn } from "~/lib/cn";

import type { FieldAriaProps, FieldRootProps } from "./types";

/**
 * RHF's `FormProvider` re-exported under a non-colliding name so consumers
 * can pair it with the Base UI `Form` primitive (`~/components/ui/form`).
 */
export const FormProvider = _FormProvider;

type BaseFormProps = ComponentProps<typeof BaseForm>;

export type FormRootProps<TFieldValues extends FieldValues> = Omit<
  BaseFormProps,
  "onSubmit"
> & {
  form: UseFormReturn<TFieldValues>;
  onSubmit?: (values: TFieldValues) => void | Promise<void>;
};

/**
 * Pairs RHF's `FormProvider` with the Base UI `Form` primitive. When
 * `onSubmit` is provided it is wrapped with `form.handleSubmit` so consumers
 * receive validated values directly.
 */
export function FormRoot<TFieldValues extends FieldValues>({
  form,
  onSubmit,
  children,
  ...formProps
}: FormRootProps<TFieldValues>): ReactElement {
  return (
    <FormProvider {...form}>
      <BaseForm
        {...formProps}
        onSubmit={onSubmit ? form.handleSubmit(onSubmit) : undefined}
      >
        {children}
      </BaseForm>
    </FormProvider>
  );
}

export function FieldRoot<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(props: FieldRootProps<TFieldValues, TName>): ReactElement {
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
    labelStrategy = "for",
    children,
  } = props;

  const reactId = useId();
  const labelId = `${reactId}-label`;
  const descriptionId = `${reactId}-description`;
  const errorId = `${reactId}-error`;
  const suppressHtmlFor = labelStrategy === "labelledby";

  return (
    <Controller
      control={control}
      defaultValue={defaultValue}
      disabled={disabled}
      name={name}
      render={({ field, fieldState, formState }) => {
        const showError =
          !!fieldState.error && (fieldState.isTouched || formState.isSubmitted);
        const describedBy =
          [description ? descriptionId : null, showError ? errorId : null]
            .filter(Boolean)
            .join(" ") || null;

        // Base UI's Field/Label/Control auto-wire `htmlFor`/`id`/
        // `aria-labelledby`/`aria-describedby` via LabelableContext + the
        // FieldRoot message-id registry. Manually setting `htmlFor` on the
        // label or `id` on the control fights that system and breaks the
        // label↔control association. We only forward `aria-labelledby` so
        // non-Base-UI composite primitives (TagsInput, FileUpload root,
        // SegmentedInput, custom Editable, PhoneInput, time-picker group)
        // still get a label reference; Base UI primitives ignore the
        // duplicate because the registered labelId matches.
        const ariaProps: FieldAriaProps = {
          ...(label ? { "aria-labelledby": labelId } : {}),
          "aria-invalid": showError,
          ...(describedBy !== null && { "aria-describedby": describedBy }),
          ...(required ? { "aria-required": true } : {}),
        };

        return (
          <Field
            className={cn(classNames?.root)}
            data-invalid={showError || undefined}
            disabled={field.disabled}
            orientation={orientation}
          >
            {label && (
              // `htmlFor: undefined` overrides Base UI's auto-htmlFor (which
              // it otherwise inherits from `LabelableProvider`'s phantom
              // `useBaseUiId()` default when no real Field.Control registers
              // a controlId). Base UI's `mergeProps` walks every key in the
              // override object via `for…in`, so an explicit `undefined`
              // wins. Without this, primitives like Toggle/Rating/FileUpload
              // produce `<label for=base-ui-…>` pointing at no element.
              <FieldLabel
                className={cn(classNames?.label)}
                id={labelId}
                {...(suppressHtmlFor ? { htmlFor: undefined } : {})}
              >
                {label}
                {required && <FieldRequiredMarker />}
              </FieldLabel>
            )}
            {children({ ariaProps, field, fieldState, showError })}
            {description && (
              <FieldDescription
                className={cn(classNames?.description)}
                id={descriptionId}
              >
                {description}
              </FieldDescription>
            )}
            {showError && (
              <FieldError
                className={cn(classNames?.error)}
                errors={[{ message: String(fieldState.error?.message ?? "") }]}
                id={errorId}
              />
            )}
          </Field>
        );
      }}
      rules={rules}
      shouldUnregister={shouldUnregister}
    />
  );
}
