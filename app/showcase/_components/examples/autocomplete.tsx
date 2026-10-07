"use client";

import { Variant } from "~/app/showcase/_components/section";

import {
  Autocomplete,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup,
} from "~/ui/autocomplete";

const fruits = ["apple", "banana", "cherry", "grape"];
const roles = ["engineer", "designer", "marketer"];
const small = ["a", "b"];

const labels: Record<string, string> = {
  a: "Option A",
  apple: "Apple",
  b: "Option B",
  banana: "Banana",
  cherry: "Cherry",
  designer: "Designer",
  engineer: "Engineer",
  grape: "Grape",
  marketer: "Marketer",
};

export function AutocompleteSection() {
  return (
    <>
      <Variant title="Default">
        <Autocomplete
          autoHighlight
          items={fruits}
          itemToStringValue={(v) => labels[v] ?? v}
        >
          <AutocompleteInput placeholder="Search fruits..." />
          <AutocompletePopup>
            <AutocompleteList>
              {(value: string) => (
                <AutocompleteItem key={value} value={value}>
                  {labels[value]}
                </AutocompleteItem>
              )}
            </AutocompleteList>
          </AutocompletePopup>
        </Autocomplete>
      </Variant>
      <Variant title="With Trigger & Clear">
        <Autocomplete
          autoHighlight
          items={roles}
          itemToStringValue={(v) => labels[v] ?? v}
        >
          <AutocompleteInput
            placeholder="Search roles..."
            showClear
            showTrigger
          />
          <AutocompletePopup>
            <AutocompleteList>
              {(value: string) => (
                <AutocompleteItem key={value} value={value}>
                  {labels[value]}
                </AutocompleteItem>
              )}
            </AutocompleteList>
          </AutocompletePopup>
        </Autocomplete>
      </Variant>
      <Variant title="Small">
        <Autocomplete
          autoHighlight
          items={small}
          itemToStringValue={(v) => labels[v] ?? v}
        >
          <AutocompleteInput placeholder="Small..." size="sm" />
          <AutocompletePopup>
            <AutocompleteList>
              {(value: string) => (
                <AutocompleteItem key={value} value={value}>
                  {labels[value]}
                </AutocompleteItem>
              )}
            </AutocompleteList>
          </AutocompletePopup>
        </Autocomplete>
      </Variant>
    </>
  );
}
