"use client";

import { Variant } from "~/app/showcase/_components/section";

import { Field, FieldDescription, FieldLabel } from "~/ui/field";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPInput,
  InputOTPSeparator,
} from "~/ui/input-otp";

export function InputOTPSection() {
  return (
    <>
      <Variant title="Default">
        <InputOTP length={6}>
          <InputOTPGroup>
            <InputOTPInput />
            <InputOTPInput />
            <InputOTPInput />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPInput />
            <InputOTPInput />
            <InputOTPInput />
          </InputOTPGroup>
        </InputOTP>
      </Variant>
      <Variant title="Connected">
        <InputOTP length={6}>
          <InputOTPGroup variant="connected">
            <InputOTPInput />
            <InputOTPInput />
            <InputOTPInput />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup variant="connected">
            <InputOTPInput />
            <InputOTPInput />
            <InputOTPInput />
          </InputOTPGroup>
        </InputOTP>
      </Variant>
      <Variant title="Large">
        <InputOTP length={6}>
          <InputOTPGroup size="lg">
            <InputOTPInput />
            <InputOTPInput />
            <InputOTPInput />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup size="lg">
            <InputOTPInput />
            <InputOTPInput />
            <InputOTPInput />
          </InputOTPGroup>
        </InputOTP>
      </Variant>
      <Variant title="Large Connected">
        <InputOTP length={6}>
          <InputOTPGroup size="lg" variant="connected">
            <InputOTPInput />
            <InputOTPInput />
            <InputOTPInput />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup size="lg" variant="connected">
            <InputOTPInput />
            <InputOTPInput />
            <InputOTPInput />
          </InputOTPGroup>
        </InputOTP>
      </Variant>
      <Variant title="With Label">
        <Field>
          <FieldLabel>Verification Code</FieldLabel>
          <FieldDescription>
            Enter the 6-digit code sent to your email.
          </FieldDescription>
          <InputOTP length={6}>
            <InputOTPGroup>
              <InputOTPInput />
              <InputOTPInput />
              <InputOTPInput />
            </InputOTPGroup>
            <InputOTPSeparator />
            <InputOTPGroup>
              <InputOTPInput />
              <InputOTPInput />
              <InputOTPInput />
            </InputOTPGroup>
          </InputOTP>
        </Field>
      </Variant>
      <Variant title="Disabled">
        <InputOTP disabled length={6}>
          <InputOTPGroup>
            <InputOTPInput />
            <InputOTPInput />
            <InputOTPInput />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPInput />
            <InputOTPInput />
            <InputOTPInput />
          </InputOTPGroup>
        </InputOTP>
      </Variant>
      <Variant title="4-Digit (No Separator)">
        <InputOTP length={4}>
          <InputOTPGroup>
            <InputOTPInput />
            <InputOTPInput />
            <InputOTPInput />
            <InputOTPInput />
          </InputOTPGroup>
        </InputOTP>
      </Variant>
      <Variant title="4-Digit Connected">
        <InputOTP length={4}>
          <InputOTPGroup variant="connected">
            <InputOTPInput />
            <InputOTPInput />
            <InputOTPInput />
            <InputOTPInput />
          </InputOTPGroup>
        </InputOTP>
      </Variant>
      <Variant title="Alpha Only">
        <InputOTP length={6} validationType="alpha">
          <InputOTPGroup>
            <InputOTPInput />
            <InputOTPInput />
            <InputOTPInput />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPInput />
            <InputOTPInput />
            <InputOTPInput />
          </InputOTPGroup>
        </InputOTP>
      </Variant>
      <Variant title="Alphanumeric">
        <InputOTP length={6} validationType="alphanumeric">
          <InputOTPGroup variant="connected">
            <InputOTPInput />
            <InputOTPInput />
            <InputOTPInput />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup variant="connected">
            <InputOTPInput />
            <InputOTPInput />
            <InputOTPInput />
          </InputOTPGroup>
        </InputOTP>
      </Variant>
    </>
  );
}
