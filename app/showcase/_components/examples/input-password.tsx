"use client";

import { Variant } from "~/app/showcase/_components/section";

import { InputPassword } from "~/ui/input-password";

export function InputPasswordSection() {
  return (
    <>
      <Variant title="Default">
        <InputPassword placeholder="Enter password..." />
      </Variant>
      <Variant title="Visible by Default">
        <InputPassword
          defaultValue="MySuperSecret123"
          defaultVisible
          placeholder="Enter password..."
        />
      </Variant>
      <Variant title="Without Toggle">
        <InputPassword
          placeholder="Hidden password field..."
          showToggle={false}
        />
      </Variant>
      <Variant title="Disabled">
        <InputPassword disabled placeholder="Disabled password..." />
      </Variant>
    </>
  );
}
