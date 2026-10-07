"use client";

import { ShieldIcon, SwordIcon, WandIcon } from "lucide-react";

import { Variant } from "~/app/showcase/_components/section";

import { Field, FieldDescription, FieldLabel } from "~/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "~/ui/select";

const FRUIT_ITEMS = {
  apple: "Apple",
  banana: "Banana",
  cherry: "Cherry",
  grape: "Grape",
};

const ROLE_ITEMS = {
  analyst: "Analyst (locked)",
  "data-scientist": "Data Scientist",
  designer: "Designer",
  engineer: "Engineer",
  marketer: "Marketer",
  operations: "Operations",
};

export function SelectSection() {
  return (
    <>
      <Variant title="Default">
        <Select defaultValue="banana" items={FRUIT_ITEMS}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Fruits</SelectLabel>
              <SelectItem value="apple">Apple</SelectItem>
              <SelectItem value="banana">Banana</SelectItem>
              <SelectItem value="cherry">Cherry</SelectItem>
              <SelectItem value="grape">Grape</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </Variant>

      <Variant title="Small">
        <Select defaultValue="apple" items={FRUIT_ITEMS}>
          <SelectTrigger size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="apple">Apple</SelectItem>
            <SelectItem value="banana">Banana</SelectItem>
          </SelectContent>
        </Select>
      </Variant>

      <Variant title="Large">
        <Select defaultValue="designer" items={ROLE_ITEMS}>
          <SelectTrigger size="lg">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="engineer">Engineer</SelectItem>
            <SelectItem value="designer">Designer</SelectItem>
            <SelectItem value="marketer">Marketer</SelectItem>
          </SelectContent>
        </Select>
      </Variant>

      <Variant title="Grouped with Disabled">
        <Select items={ROLE_ITEMS}>
          <SelectTrigger>
            <SelectValue placeholder="Pick a role..." />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectGroupLabel>Execution</SelectGroupLabel>
              <SelectItem value="engineer">Engineer</SelectItem>
              <SelectItem value="operations">Operations</SelectItem>
              <SelectItem disabled value="analyst">
                Analyst (locked)
              </SelectItem>
            </SelectGroup>
            <SelectSeparator />
            <SelectGroup>
              <SelectGroupLabel>Strategy</SelectGroupLabel>
              <SelectItem value="designer">Designer</SelectItem>
              <SelectItem value="data-scientist">Data Scientist</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </Variant>

      <Variant title="Disabled">
        <Select defaultValue="engineer" items={ROLE_ITEMS}>
          <SelectTrigger disabled>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="engineer">Engineer</SelectItem>
            <SelectItem value="designer">Designer</SelectItem>
          </SelectContent>
        </Select>
      </Variant>

      <Variant title="With Icon">
        <Select defaultValue="designer" items={ROLE_ITEMS}>
          <SelectTrigger>
            <WandIcon />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="engineer">Engineer</SelectItem>
            <SelectItem value="designer">Designer</SelectItem>
            <SelectItem value="marketer">Marketer</SelectItem>
          </SelectContent>
        </Select>
      </Variant>

      <Variant title="Options with Icons">
        <Select defaultValue="designer" items={ROLE_ITEMS}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="engineer">
              <SwordIcon />
              Engineer
            </SelectItem>
            <SelectItem value="designer">
              <WandIcon />
              Designer
            </SelectItem>
            <SelectItem value="marketer">
              <ShieldIcon />
              Marketer
            </SelectItem>
          </SelectContent>
        </Select>
      </Variant>

      <Variant title="With Field">
        <Field>
          <FieldLabel>Job Role</FieldLabel>
          <FieldDescription>Choose your job role</FieldDescription>
          <Select defaultValue="designer" items={ROLE_ITEMS}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="engineer">Engineer</SelectItem>
              <SelectItem value="designer">Designer</SelectItem>
              <SelectItem value="marketer">Marketer</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      </Variant>
    </>
  );
}
