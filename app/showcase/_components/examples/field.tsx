"use client";

import { Variant } from "~/app/showcase/_components/section";

import { Checkbox } from "~/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
  FieldTitle,
} from "~/ui/field";
import { Input } from "~/ui/input";
import { Label } from "~/ui/label";
import { Switch } from "~/ui/switch";
import { Textarea } from "~/ui/textarea";

export function FieldSection() {
  return (
    <>
      <Variant title="Orientations">
        <div className="grid grid-cols-2 gap-6">
          <div className="flex flex-col gap-3">
            <Label render={<span />} variant="sublabel">
              Vertical
            </Label>
            <FieldGroup>
              <Field>
                <FieldLabel>Full Name</FieldLabel>
                <Input placeholder="Enter name..." />
                <FieldDescription>
                  Your display name in the app.
                </FieldDescription>
              </Field>
              <Field invalid>
                <FieldLabel>Email</FieldLabel>
                <Input placeholder="Enter email..." />
                <FieldError>Please enter a valid email address.</FieldError>
              </Field>
            </FieldGroup>
          </div>
          <div className="flex flex-col gap-3">
            <Label render={<span />} variant="sublabel">
              Horizontal
            </Label>
            <FieldGroup>
              <Field orientation="horizontal">
                <FieldLabel>Dark Mode</FieldLabel>
                <Switch />
              </Field>
              <Field orientation="horizontal">
                <FieldLabel>Accept Terms</FieldLabel>
                <Checkbox />
              </Field>
              <Field orientation="horizontal">
                <FieldLabel>
                  <FieldContent>
                    <FieldTitle>Notifications</FieldTitle>
                    <FieldDescription>
                      Receive email notifications.
                    </FieldDescription>
                  </FieldContent>
                </FieldLabel>
                <Switch defaultChecked />
              </Field>
            </FieldGroup>
          </div>
        </div>
      </Variant>

      <Variant title="Separator & Disabled">
        <div className="grid grid-cols-2 gap-6">
          <div className="flex flex-col gap-3">
            <Label render={<span />} variant="sublabel">
              Separator
            </Label>
            <FieldGroup>
              <Field>
                <FieldLabel>First Name</FieldLabel>
                <Input placeholder="Enter first name..." />
              </Field>
              <FieldSeparator>or</FieldSeparator>
              <Field>
                <FieldLabel>Nickname</FieldLabel>
                <Input placeholder="Enter nickname..." />
              </Field>
            </FieldGroup>
          </div>
          <div className="flex flex-col gap-3">
            <Label render={<span />} variant="sublabel">
              Disabled
            </Label>
            <FieldGroup>
              <Field disabled>
                <FieldLabel>Locked Field</FieldLabel>
                <Input placeholder="Cannot edit..." />
                <FieldDescription>This field is disabled.</FieldDescription>
              </Field>
            </FieldGroup>
          </div>
        </div>
      </Variant>

      <Variant title="Responsive">
        <FieldGroup>
          <Field orientation="responsive">
            <FieldLabel>Username</FieldLabel>
            <Input placeholder="Enter username..." />
          </Field>
          <Field orientation="responsive">
            <FieldLabel>Bio</FieldLabel>
            <Textarea placeholder="Tell us about yourself..." />
          </Field>
        </FieldGroup>
      </Variant>
    </>
  );
}
