"use client";

import { Variant } from "~/app/showcase/_components/section";

import { Button } from "~/ui/button";
import {
  Editable,
  EditableArea,
  EditableCancel,
  EditableInput,
  EditableLabel,
  EditablePreview,
  EditableSubmit,
  EditableToolbar,
  EditableTrigger,
} from "~/ui/editable";

export function EditableSection() {
  return (
    <>
      <Variant title="Default">
        <Editable defaultValue="Click to edit" placeholder="Enter your text">
          <EditableLabel>Label</EditableLabel>
          <EditableArea>
            <EditablePreview />
            <EditableInput />
          </EditableArea>
          <EditableTrigger render={<Button className="w-fit" size="sm" />}>
            Edit
          </EditableTrigger>
          <EditableToolbar>
            <EditableSubmit render={<Button size="sm" />}>Save</EditableSubmit>
            <EditableCancel render={<Button size="sm" variant="outline" />}>
              Cancel
            </EditableCancel>
          </EditableToolbar>
        </Editable>
      </Variant>
      <Variant title="Double Click">
        <Editable
          defaultValue="Double click to edit"
          placeholder="Enter your text"
          triggerMode="dblclick"
        >
          <EditableLabel>Label</EditableLabel>
          <EditableArea>
            <EditablePreview />
            <EditableInput />
          </EditableArea>
          <EditableToolbar>
            <EditableSubmit render={<Button size="sm" />}>Save</EditableSubmit>
            <EditableCancel render={<Button size="sm" variant="outline" />}>
              Cancel
            </EditableCancel>
          </EditableToolbar>
        </Editable>
      </Variant>
      <Variant title="Autosize">
        <Editable
          autosize
          defaultValue="Adjust the size of the input with the text inside."
        >
          <EditableLabel>Autosize</EditableLabel>
          <EditableArea>
            <EditablePreview className="whitespace-pre-wrap" />
            <EditableInput />
          </EditableArea>
          <EditableToolbar>
            <EditableSubmit render={<Button size="sm" />}>Save</EditableSubmit>
            <EditableCancel render={<Button size="sm" variant="outline" />}>
              Cancel
            </EditableCancel>
          </EditableToolbar>
        </Editable>
      </Variant>
      <Variant title="Disabled">
        <Editable defaultValue="Cannot be edited" disabled>
          <EditableLabel>Label</EditableLabel>
          <EditableArea>
            <EditablePreview />
            <EditableInput />
          </EditableArea>
          <EditableTrigger render={<Button className="w-fit" size="sm" />}>
            Edit
          </EditableTrigger>
        </Editable>
      </Variant>
    </>
  );
}
