"use client";

import type { RowData } from "@tanstack/react-table";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

import type { SharedColumn } from "~/components/data/shared/features";
import type { ExtendedColumnFilter } from "~/components/data/shared/types";
import { DataTableRangeFilter } from "~/components/data/table/range-filter";

import { Badge } from "~/ui/badge";
import { Button } from "~/ui/button";
import { Calendar } from "~/ui/calendar";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "~/ui/command";
import {
  Faceted,
  FacetedBadgeList,
  FacetedContent,
  FacetedEmpty,
  FacetedGroup,
  FacetedInput,
  FacetedItem,
  FacetedList,
  FacetedTrigger,
} from "~/ui/faceted";
import { GroupText } from "~/ui/group";
import { Input } from "~/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "~/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectPrimitive,
  SelectTrigger,
  SelectValue,
} from "~/ui/select";

import { DATE_RANGE_FORMAT } from "~/constants/dates";

const BOOLEAN_ITEMS: Record<string, string> = {
  false: "False",
  true: "True",
};

type FilterValueInputLayout = "list" | "menu";

interface FilterValueInputProps<TData extends RowData> {
  column: SharedColumn<TData>;
  filter: ExtendedColumnFilter<TData>;
  inputId: string;
  layout: FilterValueInputLayout;
  onFilterUpdate: (
    filterId: string,
    updates: Partial<Omit<ExtendedColumnFilter<TData>, "filterId">>
  ) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
}

export function FilterValueInput<TData extends RowData>({
  filter,
  column,
  inputId,
  layout,
  onFilterUpdate,
  open,
  setOpen,
}: FilterValueInputProps<TData>) {
  // TanStack Table v9 fixed the instance-level interior mutability (TanStack/table#5567), but this component reads table getters through props whose identity does not change when the underlying state does — the Compiler would memoize the read and render stale UI.
  "use no memo";

  const columnMeta = column.columnDef.meta;

  if (filter.operator === "isEmpty" || filter.operator === "isNotEmpty") {
    if (layout === "menu") {
      return (
        <GroupText
          aria-label={`${columnMeta?.label} filter is ${
            filter.operator === "isEmpty" ? "empty" : "not empty"
          }`}
          aria-live="polite"
          className="w-16 bg-transparent text-muted-foreground"
          id={inputId}
          role="status"
        />
      );
    }

    return (
      <div
        aria-label={`${columnMeta?.label} filter is ${
          filter.operator === "isEmpty" ? "empty" : "not empty"
        }`}
        aria-live="polite"
        className="h-field-sm w-full rounded-lg border bg-transparent sm:h-field-xs"
        id={inputId}
        role="status"
      />
    );
  }

  switch (filter.variant) {
    case "text":
    case "number":
    case "range": {
      if (
        (filter.variant === "range" && filter.operator === "isBetween") ||
        filter.operator === "isBetween"
      ) {
        return (
          <DataTableRangeFilter
            className={
              layout === "menu"
                ? "max-w-28 gap-0 **:data-[slot=input-control]:rounded-none **:data-[slot=range-min]:border-r-0"
                : undefined
            }
            column={column}
            filter={filter}
            inputId={inputId}
            onFilterUpdate={onFilterUpdate}
          />
        );
      }

      const isNumber =
        filter.variant === "number" || filter.variant === "range";

      if (layout === "menu") {
        return (
          <Input
            className="w-24"
            defaultValue={typeof filter.value === "string" ? filter.value : ""}
            id={inputId}
            inputMode={isNumber ? "numeric" : undefined}
            onChange={(event) =>
              onFilterUpdate(filter.filterId, { value: event.target.value })
            }
            placeholder={columnMeta?.placeholder ?? "Enter value..."}
            size="sm"
            type={isNumber ? "number" : "text"}
          />
        );
      }

      return (
        <Input
          aria-describedby={`${inputId}-description`}
          aria-label={`${columnMeta?.label} filter value`}
          className="w-full"
          defaultValue={
            typeof filter.value === "string" ? filter.value : undefined
          }
          id={inputId}
          inputMode={isNumber ? "numeric" : undefined}
          onChange={(event) =>
            onFilterUpdate(filter.filterId, {
              value: event.target.value,
            })
          }
          placeholder={columnMeta?.placeholder ?? "Enter a value..."}
          size="sm"
          type={isNumber ? "number" : filter.variant}
        />
      );
    }

    case "boolean": {
      const inputListboxId = `${inputId}-listbox`;

      if (layout === "menu") {
        return (
          <Select
            items={BOOLEAN_ITEMS}
            modal={false}
            onOpenChange={setOpen}
            onValueChange={(value) => {
              if (value == null) return;
              onFilterUpdate(filter.filterId, { value });
            }}
            open={open}
            value={typeof filter.value === "string" ? filter.value : "true"}
          >
            <SelectPrimitive.Trigger
              aria-controls={inputListboxId}
              id={inputId}
              render={<Button size="sm" variant="outline" />}
            >
              <SelectValue />
            </SelectPrimitive.Trigger>
            <SelectContent id={inputListboxId} indicator="end">
              <SelectItem value="true">True</SelectItem>
              <SelectItem value="false">False</SelectItem>
            </SelectContent>
          </Select>
        );
      }

      if (Array.isArray(filter.value)) return null;

      return (
        <Select
          items={BOOLEAN_ITEMS}
          modal={false}
          onOpenChange={setOpen}
          onValueChange={(value) => {
            if (value == null) return;
            onFilterUpdate(filter.filterId, { value });
          }}
          open={open}
          value={typeof filter.value === "string" ? filter.value : ""}
        >
          <SelectTrigger
            aria-controls={inputListboxId}
            aria-label={`${columnMeta?.label} boolean filter`}
            className="w-full"
            id={inputId}
            size="sm"
          >
            <SelectValue placeholder="Select value" />
          </SelectTrigger>
          <SelectContent id={inputListboxId} indicator="end">
            <SelectItem value="true">True</SelectItem>
            <SelectItem value="false">False</SelectItem>
          </SelectContent>
        </Select>
      );
    }

    case "select":
    case "multiSelect": {
      const inputListboxId = `${inputId}-listbox`;

      if (layout === "menu") {
        const options = columnMeta?.options ?? [];
        const selectedValues = Array.isArray(filter.value)
          ? filter.value
          : [filter.value];

        const selectedOptions = options.filter((option) =>
          selectedValues.includes(option.value)
        );

        return (
          <Popover modal="trap-focus" onOpenChange={setOpen} open={open}>
            <PopoverTrigger
              render={
                <Button
                  aria-controls={inputListboxId}
                  className="min-w-16"
                  id={inputId}
                  size="sm"
                  variant="outline"
                />
              }
            >
              {selectedOptions.length === 0 ? (
                filter.variant === "multiSelect" ? (
                  "Select options..."
                ) : (
                  "Select option..."
                )
              ) : (
                <>
                  {selectedOptions.map((selectedOption) =>
                    selectedOption.icon ? (
                      <selectedOption.icon key={selectedOption.value} />
                    ) : null
                  )}
                  <span className="truncate">
                    {selectedOptions.length > 1
                      ? `${selectedOptions.length} selected`
                      : selectedOptions[0]?.label}
                  </span>
                </>
              )}
            </PopoverTrigger>
            <PopoverContent
              align="start"
              className="w-48 p-0"
              id={inputListboxId}
            >
              <Command indicator="end" items={options}>
                <CommandInput placeholder="Search options..." />
                <CommandList>
                  <CommandEmpty>No options found.</CommandEmpty>
                  <CommandGroup>
                    {options.map((option) => (
                      <CommandItem
                        data-selected={
                          selectedValues.includes(option.value) || undefined
                        }
                        key={option.value}
                        onClick={() => {
                          const value =
                            filter.variant === "multiSelect"
                              ? selectedValues.includes(option.value)
                                ? selectedValues.filter(
                                    (v) => v !== option.value
                                  )
                                : [...selectedValues, option.value]
                              : option.value;
                          onFilterUpdate(filter.filterId, { value });
                        }}
                        value={option.value}
                      >
                        {option.icon && <option.icon />}
                        <span className="truncate">{option.label}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        );
      }

      const multiple = filter.variant === "multiSelect";
      const selectedValues = multiple
        ? Array.isArray(filter.value)
          ? filter.value
          : []
        : typeof filter.value === "string"
          ? filter.value
          : undefined;

      return (
        <Faceted
          multiple={multiple}
          onOpenChange={setOpen}
          onValueChange={(value) => {
            onFilterUpdate(filter.filterId, {
              value,
            });
          }}
          open={open}
          value={selectedValues}
        >
          <FacetedTrigger
            render={
              <Button
                aria-controls={inputListboxId}
                aria-label={`${columnMeta?.label} filter value${multiple ? "s" : ""}`}
                className="w-full"
                id={inputId}
                size="sm"
                variant="outline"
              />
            }
          >
            <FacetedBadgeList
              options={columnMeta?.options}
              placeholder={
                columnMeta?.placeholder ??
                `Select option${multiple ? "s" : ""}...`
              }
            />
          </FacetedTrigger>
          <FacetedContent
            className="w-50"
            id={inputListboxId}
            items={columnMeta?.options}
          >
            <FacetedInput
              aria-label={`Search ${columnMeta?.label} options`}
              placeholder={columnMeta?.placeholder ?? "Search options..."}
            />
            <FacetedList>
              <FacetedEmpty>No options found.</FacetedEmpty>
              <FacetedGroup>
                {columnMeta?.options?.map((option) => (
                  <FacetedItem key={option.value} value={option.value}>
                    {option.icon && <option.icon />}
                    <span>{option.label}</span>
                    {option.count && (
                      <Badge
                        className="ml-auto"
                        size="count"
                        variant="count-muted"
                      >
                        {option.count}
                      </Badge>
                    )}
                  </FacetedItem>
                ))}
              </FacetedGroup>
            </FacetedList>
          </FacetedContent>
        </Faceted>
      );
    }

    case "date":
    case "dateRange": {
      const inputListboxId = `${inputId}-listbox`;

      const dateValue = Array.isArray(filter.value)
        ? filter.value.filter(Boolean)
        : [filter.value, filter.value].filter(Boolean);

      const startDate = dateValue[0]
        ? new Date(Number(dateValue[0]))
        : undefined;
      const endDate = dateValue[1] ? new Date(Number(dateValue[1])) : undefined;

      const isSameDate =
        startDate &&
        endDate &&
        startDate.toDateString() === endDate.toDateString();

      const placeholder = layout === "menu" ? "Pick date..." : "Pick a date";

      const displayValue =
        filter.operator === "isBetween" &&
        dateValue.length === 2 &&
        !isSameDate &&
        startDate &&
        endDate
          ? `${format(startDate, DATE_RANGE_FORMAT)} - ${format(endDate, DATE_RANGE_FORMAT)}`
          : startDate
            ? format(startDate, DATE_RANGE_FORMAT)
            : placeholder;

      return (
        <Popover modal="trap-focus" onOpenChange={setOpen} open={open}>
          <PopoverTrigger
            render={
              layout === "menu" ? (
                <Button
                  aria-controls={inputListboxId}
                  id={inputId}
                  size="sm"
                  variant="outline"
                />
              ) : (
                <Button
                  aria-controls={inputListboxId}
                  aria-label={`${columnMeta?.label} date filter`}
                  className="w-full justify-start text-left"
                  id={inputId}
                  size="sm"
                  variant="outline"
                />
              )
            }
          >
            <CalendarIcon />
            <span className="truncate">{displayValue}</span>
          </PopoverTrigger>
          <PopoverContent
            align="start"
            className="w-auto p-0"
            id={inputListboxId}
          >
            {filter.operator === "isBetween" ? (
              <Calendar
                aria-label={
                  layout === "menu"
                    ? undefined
                    : `Select ${columnMeta?.label} date range`
                }
                captionLayout="dropdown"
                mode="range"
                onSelect={(date) => {
                  onFilterUpdate(filter.filterId, {
                    value: date
                      ? [
                          (date.from?.getTime() ?? "").toString(),
                          (date.to?.getTime() ?? "").toString(),
                        ]
                      : [],
                  });
                }}
                selected={
                  dateValue.length === 2
                    ? {
                        from: new Date(Number(dateValue[0])),
                        to: new Date(Number(dateValue[1])),
                      }
                    : {
                        from: new Date(),
                        to: new Date(),
                      }
                }
              />
            ) : (
              <Calendar
                aria-label={
                  layout === "menu"
                    ? undefined
                    : `Select ${columnMeta?.label} date`
                }
                captionLayout="dropdown"
                mode="single"
                onSelect={(date) => {
                  onFilterUpdate(filter.filterId, {
                    value: (date?.getTime() ?? "").toString(),
                  });
                  if (layout === "list") {
                    setOpen(false);
                  }
                }}
                selected={
                  dateValue[0] ? new Date(Number(dateValue[0])) : undefined
                }
              />
            )}
          </PopoverContent>
        </Popover>
      );
    }

    default:
      return null;
  }
}
