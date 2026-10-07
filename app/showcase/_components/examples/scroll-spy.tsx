"use client";

import { type Ref, useState } from "react";

import { Variant } from "~/app/showcase/_components/section";

import {
  ScrollSpy,
  ScrollSpyLink,
  ScrollSpyNav,
  ScrollSpyViewport,
  ScrollSpySection as SpySection,
} from "~/ui/scroll-spy";

export function ScrollSpySection() {
  return (
    <>
      <Variant title="Default (Horizontal nav)">
        <HorizontalScrollSpy />
      </Variant>

      <Variant title="Vertical nav (top bar)">
        <VerticalScrollSpy />
      </Variant>
    </>
  );
}

function HorizontalScrollSpy() {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  return (
    <ScrollSpy
      className="h-96 w-full border"
      offset={16}
      scrollContainer={container}
    >
      <ScrollSpyNav className="w-40 border-r p-4">
        <ScrollSpyLink value="introduction">Introduction</ScrollSpyLink>
        <ScrollSpyLink value="getting-started">Getting Started</ScrollSpyLink>
        <ScrollSpyLink value="usage">Usage</ScrollSpyLink>
        <ScrollSpyLink value="api-reference">API Reference</ScrollSpyLink>
      </ScrollSpyNav>
      <ScrollSpyViewport
        className="overflow-y-auto p-4"
        ref={setContainer as Ref<HTMLDivElement>}
      >
        <SpySection value="introduction">
          <h2 className="font-bold text-2xl">Introduction</h2>
          <p className="mt-2 text-muted-foreground">
            ScrollSpy automatically updates navigation links based on scroll
            position.
          </p>
          <div className="mt-4 h-64 rounded-lg bg-accent" />
        </SpySection>
        <SpySection value="getting-started">
          <h2 className="font-bold text-2xl">Getting Started</h2>
          <p className="mt-2 text-muted-foreground">
            Install the component using the CLI or copy the source code.
          </p>
          <div className="mt-4 h-64 rounded-lg bg-accent" />
        </SpySection>
        <SpySection value="usage">
          <h2 className="font-bold text-2xl">Usage</h2>
          <p className="mt-2 text-muted-foreground">
            Use the Root, Nav, Link, and Section components together.
          </p>
          <div className="mt-4 h-64 rounded-lg bg-accent" />
        </SpySection>
        <SpySection value="api-reference">
          <h2 className="font-bold text-2xl">API Reference</h2>
          <p className="mt-2 text-muted-foreground">
            Complete API documentation for all ScrollSpy components.
          </p>
          <div className="mt-4 h-64 rounded-lg bg-accent" />
        </SpySection>
      </ScrollSpyViewport>
    </ScrollSpy>
  );
}

function VerticalScrollSpy() {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  return (
    <ScrollSpy
      className="h-96 w-full border"
      offset={10}
      orientation="vertical"
      scrollContainer={container}
    >
      <ScrollSpyNav className="border-b p-4">
        <ScrollSpyLink value="overview">Overview</ScrollSpyLink>
        <ScrollSpyLink value="features">Features</ScrollSpyLink>
        <ScrollSpyLink value="installation">Installation</ScrollSpyLink>
        <ScrollSpyLink value="examples">Examples</ScrollSpyLink>
      </ScrollSpyNav>
      <ScrollSpyViewport
        className="overflow-y-auto p-4"
        ref={setContainer as Ref<HTMLDivElement>}
      >
        <SpySection value="overview">
          <h2 className="font-bold text-2xl">Overview</h2>
          <p className="mt-2 text-muted-foreground">
            ScrollSpy with vertical orientation for top-bar navigation.
          </p>
          <div className="mt-4 h-64 rounded-lg bg-accent" />
        </SpySection>
        <SpySection value="features">
          <h2 className="font-bold text-2xl">Features</h2>
          <p className="mt-2 text-muted-foreground">
            All features available in this component.
          </p>
          <div className="mt-4 h-64 rounded-lg bg-accent" />
        </SpySection>
        <SpySection value="installation">
          <h2 className="font-bold text-2xl">Installation</h2>
          <p className="mt-2 text-muted-foreground">
            How to install and set up the component.
          </p>
          <div className="mt-4 h-64 rounded-lg bg-accent" />
        </SpySection>
        <SpySection value="examples">
          <h2 className="font-bold text-2xl">Examples</h2>
          <p className="mt-2 text-muted-foreground">
            Various examples showing different use cases.
          </p>
          <div className="mt-4 h-64 rounded-lg bg-accent" />
        </SpySection>
      </ScrollSpyViewport>
    </ScrollSpy>
  );
}
