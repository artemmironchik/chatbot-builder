"use client";

import { Variant } from "~/app/showcase/_components/section";

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxValue,
} from "~/ui/combobox";

const ROLES = ["Engineer", "Designer", "Marketer", "Support"];
const DEPARTMENTS = ["Engineering", "Design", "Marketing"];
const SHORT = ["Option A", "Option B"];
const GROUPED_ROLES = [
  {
    items: ["Engineer", "Operations", "Product Manager"],
    value: "Technical",
  },
  {
    items: ["Designer", "Analyst", "Consultant"],
    value: "Creative",
  },
];

export function ComboboxSection() {
  return (
    <>
      <Variant title="Default">
        <Combobox items={ROLES}>
          <ComboboxInput placeholder="Pick a role..." />
          <ComboboxPopup>
            <ComboboxList>
              {(role: string) => (
                <ComboboxItem key={role} value={role}>
                  {role}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxPopup>
        </Combobox>
      </Variant>
      <Variant title="With Clear">
        <Combobox items={DEPARTMENTS}>
          <ComboboxInput placeholder="Pick a department..." showClear />
          <ComboboxPopup>
            <ComboboxList>
              {(dept: string) => (
                <ComboboxItem key={dept} value={dept}>
                  {dept}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxPopup>
        </Combobox>
      </Variant>
      <Variant title="Small">
        <Combobox items={SHORT}>
          <ComboboxInput placeholder="Small combobox..." size="sm" />
          <ComboboxPopup>
            <ComboboxList>
              {(opt: string) => (
                <ComboboxItem key={opt} value={opt}>
                  {opt}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxPopup>
        </Combobox>
      </Variant>
      <Variant title="Multiple">
        <Combobox defaultValue={["Engineer"]} items={ROLES} multiple>
          <ComboboxChips>
            <ComboboxValue>
              {(values: string[]) =>
                values.map((v) => <ComboboxChip key={v}>{v}</ComboboxChip>)
              }
            </ComboboxValue>
            <ComboboxChipsInput placeholder="Select roles..." />
          </ComboboxChips>
          <ComboboxPopup>
            <ComboboxList>
              {(role: string) => (
                <ComboboxItem key={role} value={role}>
                  {role}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxPopup>
        </Combobox>
      </Variant>
      <Variant title="Grouped">
        <Combobox items={GROUPED_ROLES}>
          <ComboboxInput placeholder="Search role..." />
          <ComboboxPopup>
            <ComboboxList>
              {(group: (typeof GROUPED_ROLES)[number]) => (
                <ComboboxGroup items={group.items} key={group.value}>
                  <ComboboxGroupLabel>{group.value}</ComboboxGroupLabel>
                  <ComboboxCollection>
                    {(role: string) => (
                      <ComboboxItem key={role} value={role}>
                        {role}
                      </ComboboxItem>
                    )}
                  </ComboboxCollection>
                </ComboboxGroup>
              )}
            </ComboboxList>
            <ComboboxEmpty>No results found.</ComboboxEmpty>
          </ComboboxPopup>
        </Combobox>
      </Variant>
    </>
  );
}
