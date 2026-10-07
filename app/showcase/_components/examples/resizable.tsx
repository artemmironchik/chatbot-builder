"use client";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "~/ui/resizable";

export function ResizableSection() {
  return (
    <ResizablePanelGroup
      className="min-h-32 rounded-lg border"
      orientation="horizontal"
    >
      <ResizablePanel defaultSize={50}>
        <div className="flex h-full items-center justify-center p-4">
          <span className="text-muted-foreground text-sm">Panel A</span>
        </div>
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize={50}>
        <div className="flex h-full items-center justify-center p-4">
          <span className="text-muted-foreground text-sm">Panel B</span>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
