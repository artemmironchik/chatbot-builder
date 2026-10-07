"use client";

import { Variant } from "~/app/showcase/_components/section";

import { Field, FieldLabel } from "~/ui/field";
import { Fieldset, FieldsetLegend } from "~/ui/fieldset";
import { Input } from "~/ui/input";

export function FormFieldsetSection() {
  return (
    <Variant title="Fieldset">
      <Fieldset>
        <FieldsetLegend>Profile Details</FieldsetLegend>
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input placeholder="Enter name..." />
        </Field>
        <Field>
          <FieldLabel>Class</FieldLabel>
          <Input placeholder="Enter class..." />
        </Field>
      </Fieldset>
    </Variant>
  );
}
