"use client";

import { createContext, type ReactNode, type RefObject, useRef } from "react";

import { Badge } from "~/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "~/ui/card";

const VariantSlotContext = createContext<RefObject<number> | null>(null);

export function VariantSlotProvider({ children }: { children: ReactNode }) {
  const cursor = useRef(0);
  cursor.current = 0;
  return (
    <VariantSlotContext.Provider value={cursor}>
      {children}
    </VariantSlotContext.Provider>
  );
}

type SectionShellProps = {
  groupId: string;
  groupLabel: string;
  title: string;
  slug: string;
  wide: boolean;
  children: ReactNode;
};

export function SectionShell({ title, slug, children }: SectionShellProps) {
  return (
    <VariantSlotProvider key={slug}>
      <Card className="overflow-clip">
        <CardHeader className="border-b bg-muted/50">
          <CardTitle className="scroll-mt-24" id={slug}>
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">{children}</CardContent>
      </Card>
    </VariantSlotProvider>
  );
}

export function Variant({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="relative rounded-md bg-background p-3 pt-4">
      <Badge
        className="absolute top-0 left-3 -translate-y-1/2 uppercase backdrop-blur-sm"
        corners="circle"
        size="sm"
        variant="secondary"
      >
        {title}
      </Badge>
      {children}
    </div>
  );
}
