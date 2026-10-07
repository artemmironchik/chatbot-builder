"use client";

import { Variant } from "~/app/showcase/_components/section";

import {
  PhoneInput,
  PhoneInputCountrySelect,
  PhoneInputField,
} from "~/ui/phone-input";

export function PhoneInputSection() {
  return (
    <>
      <Variant title="Default">
        <PhoneInput>
          <PhoneInputCountrySelect />
          <PhoneInputField
            aria-label="Phone number"
            placeholder="123 456 7890"
          />
        </PhoneInput>
      </Variant>
      <Variant title="Disabled">
        <PhoneInput disabled>
          <PhoneInputCountrySelect />
          <PhoneInputField
            aria-label="Phone number"
            placeholder="123 456 7890"
          />
        </PhoneInput>
      </Variant>
    </>
  );
}
