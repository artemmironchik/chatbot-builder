"use client";

import { Variant } from "~/app/showcase/_components/section";

import {
  KeyValue,
  KeyValueAdd,
  KeyValueError,
  KeyValueItem,
  KeyValueKeyInput,
  KeyValueList,
  KeyValueRemove,
  KeyValueValueInput,
} from "~/ui/key-value";

function KeyValueBase() {
  return (
    <KeyValue>
      <KeyValueList>
        <KeyValueItem>
          <KeyValueKeyInput />
          <KeyValueValueInput />
          <KeyValueRemove />
        </KeyValueItem>
      </KeyValueList>
      <KeyValueAdd />
    </KeyValue>
  );
}

function KeyValueWithValidation() {
  return (
    <KeyValue
      allowDuplicateKeys={false}
      maxItems={4}
      minItems={1}
      onKeyValidate={(key) =>
        key.trim() === "" ? "Key is required" : undefined
      }
    >
      <KeyValueList>
        <KeyValueItem>
          <div className="flex flex-1 flex-col gap-1">
            <KeyValueKeyInput />
            <KeyValueError field="key" />
          </div>
          <div className="flex flex-1 flex-col gap-1">
            <KeyValueValueInput />
            <KeyValueError field="value" />
          </div>
          <KeyValueRemove />
        </KeyValueItem>
      </KeyValueList>
      <KeyValueAdd />
    </KeyValue>
  );
}

function KeyValueDisabled() {
  return (
    <KeyValue
      defaultValue={[
        { id: "1", key: "API_KEY", value: "sk-xxxx" },
        { id: "2", key: "ENV", value: "production" },
      ]}
      disabled
    >
      <KeyValueList>
        <KeyValueItem>
          <KeyValueKeyInput />
          <KeyValueValueInput />
          <KeyValueRemove />
        </KeyValueItem>
      </KeyValueList>
      <KeyValueAdd />
    </KeyValue>
  );
}

export function KeyValueSection() {
  return (
    <>
      <Variant title="Default">
        <KeyValueBase />
      </Variant>
      <Variant title="With Validation">
        <KeyValueWithValidation />
      </Variant>
      <Variant title="Disabled">
        <KeyValueDisabled />
      </Variant>
    </>
  );
}
