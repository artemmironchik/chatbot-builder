"use client";

import { Variant } from "~/app/showcase/_components/section";

import { Input } from "~/ui/input";
import {
  TagsInput,
  TagsInputClear,
  TagsInputInput,
  TagsInputItem,
  TagsInputLabel,
  TagsInputList,
} from "~/ui/tags-input";

export function TagsInputSection() {
  return (
    <>
      <Variant title="Default">
        <TagsInput defaultValue={["react", "typescript"]}>
          {({ value }) => (
            <TagsInputList>
              {value.map((v, i) => (
                <TagsInputItem index={i} key={v} value={v} />
              ))}
              <TagsInputInput placeholder="Add tag..." />
            </TagsInputList>
          )}
        </TagsInput>
      </Variant>

      <Variant title="With Label">
        <TagsInput defaultValue={["design", "ux"]}>
          {({ value }) => (
            <>
              <TagsInputLabel>Skills</TagsInputLabel>
              <TagsInputList>
                {value.map((v, i) => (
                  <TagsInputItem index={i} key={v} value={v} />
                ))}
                <TagsInputInput placeholder="Add a skill..." />
              </TagsInputList>
            </>
          )}
        </TagsInput>
      </Variant>

      <Variant title="Tags Below Input">
        <TagsInput defaultValue={["react", "nextjs"]} placement="below">
          {({ value }) => (
            <>
              <TagsInputLabel>Topics</TagsInputLabel>
              <TagsInputInput
                placeholder="Type a topic and press Enter..."
                render={<Input />}
              />
              {value.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {value.map((v, i) => (
                    <TagsInputItem index={i} key={v} value={v} />
                  ))}
                </div>
              )}
            </>
          )}
        </TagsInput>
      </Variant>

      <Variant title="Editable">
        <TagsInput defaultValue={["edit-me", "double-click"]} editable>
          {({ value }) => (
            <TagsInputList>
              {value.map((v, i) => (
                <TagsInputItem index={i} key={v} value={v} />
              ))}
              <TagsInputInput placeholder="Double-click tag to edit" />
            </TagsInputList>
          )}
        </TagsInput>
      </Variant>

      <Variant title="Add on Paste / Tab">
        <TagsInput addOnPaste addOnTab defaultValue={["one"]}>
          {({ value }) => (
            <TagsInputList>
              {value.map((v, i) => (
                <TagsInputItem index={i} key={v} value={v} />
              ))}
              <TagsInputInput placeholder="Paste 'a,b,c' or Tab to add" />
            </TagsInputList>
          )}
        </TagsInput>
      </Variant>

      <Variant title="Max 3 Tags">
        <TagsInput defaultValue={["a", "b"]} max={3}>
          {({ value }) => (
            <TagsInputList>
              {value.map((v, i) => (
                <TagsInputItem index={i} key={v} value={v} />
              ))}
              <TagsInputInput placeholder="One more allowed..." />
            </TagsInputList>
          )}
        </TagsInput>
      </Variant>

      <Variant title="With Validation (min 3 chars, no duplicates)">
        <TagsInput onValidate={(v) => v.length >= 3}>
          {({ value }) => (
            <TagsInputList>
              {value.map((v, i) => (
                <TagsInputItem index={i} key={v} value={v} />
              ))}
              <TagsInputInput placeholder="Min 3 chars..." />
            </TagsInputList>
          )}
        </TagsInput>
      </Variant>

      <Variant title="Clear">
        <TagsInput defaultValue={["alpha", "beta", "gamma"]}>
          {({ value }) => (
            <>
              <TagsInputList>
                {value.map((v, i) => (
                  <TagsInputItem index={i} key={v} value={v} />
                ))}
                <TagsInputInput placeholder="Add..." />
              </TagsInputList>
              <TagsInputClear className="self-start text-muted-foreground text-sm hover:text-foreground">
                Clear all
              </TagsInputClear>
            </>
          )}
        </TagsInput>
      </Variant>

      <Variant title="Disabled">
        <TagsInput defaultValue={["locked"]} disabled>
          {({ value }) => (
            <TagsInputList>
              {value.map((v, i) => (
                <TagsInputItem index={i} key={v} value={v} />
              ))}
              <TagsInputInput placeholder="Disabled" />
            </TagsInputList>
          )}
        </TagsInput>
      </Variant>

      <Variant title="Read-only">
        <TagsInput defaultValue={["frozen", "values"]} readOnly>
          {({ value }) => (
            <TagsInputList>
              {value.map((v, i) => (
                <TagsInputItem index={i} key={v} value={v} />
              ))}
              <TagsInputInput placeholder="Read-only" />
            </TagsInputList>
          )}
        </TagsInput>
      </Variant>

      <Variant title="Loop Focus">
        <TagsInput defaultValue={["one", "two", "three"]} loop>
          {({ value }) => (
            <TagsInputList>
              {value.map((v, i) => (
                <TagsInputItem index={i} key={v} value={v} />
              ))}
              <TagsInputInput placeholder="Arrow keys loop..." />
            </TagsInputList>
          )}
        </TagsInput>
      </Variant>

      <Variant title="Custom Delimiter (|)">
        <TagsInput addOnPaste defaultValue={["foo"]} delimiter="|">
          {({ value }) => (
            <TagsInputList>
              {value.map((v, i) => (
                <TagsInputItem index={i} key={v} value={v} />
              ))}
              <TagsInputInput placeholder="Paste 'a|b|c'..." />
            </TagsInputList>
          )}
        </TagsInput>
      </Variant>

      <Variant title="Blur adds tag">
        <TagsInput blurBehavior="add" defaultValue={["saved"]}>
          {({ value }) => (
            <TagsInputList>
              {value.map((v, i) => (
                <TagsInputItem index={i} key={v} value={v} />
              ))}
              <TagsInputInput placeholder="Type and click away..." />
            </TagsInputList>
          )}
        </TagsInput>
      </Variant>
    </>
  );
}
