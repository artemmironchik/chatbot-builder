import { Variant } from "~/app/showcase/_components/section";

import { Kbd, KbdGroup } from "~/ui/kbd";
import { Label } from "~/ui/label";

export function KbdSection() {
  return (
    <Variant title="Keyboard Shortcuts">
      <div className="grid grid-cols-3 gap-x-10 gap-y-5">
        <div className="flex flex-col gap-3">
          <Label render={<span />} variant="sublabel">
            Navigation
          </Label>
          <div className="flex items-center gap-3">
            <KbdGroup>
              <Kbd>⌘</Kbd>
              <Kbd>K</Kbd>
            </KbdGroup>
            <span className="text-muted-foreground text-sm">
              Command palette
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Kbd>Esc</Kbd>
            <span className="text-muted-foreground text-sm">Close dialog</span>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <Label render={<span />} variant="sublabel">
            Editing
          </Label>
          <div className="flex items-center gap-3">
            <KbdGroup>
              <Kbd>⌘</Kbd>
              <Kbd>⇧</Kbd>
              <Kbd>S</Kbd>
            </KbdGroup>
            <span className="text-muted-foreground text-sm">Save all</span>
          </div>
          <div className="flex items-center gap-3">
            <KbdGroup>
              <Kbd>⌘</Kbd>
              <Kbd>Z</Kbd>
            </KbdGroup>
            <span className="text-muted-foreground text-sm">Undo</span>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <Label render={<span />} variant="sublabel">
            Modifiers
          </Label>
          <div className="flex items-center gap-3">
            <KbdGroup>
              <Kbd>Ctrl</Kbd>
              <Kbd>Shift</Kbd>
              <Kbd>P</Kbd>
            </KbdGroup>
            <span className="text-muted-foreground text-sm">Quick open</span>
          </div>
          <div className="flex items-center gap-3">
            <KbdGroup>
              <Kbd>Alt</Kbd>
              <Kbd>Tab</Kbd>
            </KbdGroup>
            <span className="text-muted-foreground text-sm">Switch window</span>
          </div>
        </div>
      </div>
    </Variant>
  );
}
