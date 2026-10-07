"use client";

import { Variant } from "~/app/showcase/_components/section";

import { Tabs, TabsList, TabsPanel, TabsTab } from "~/ui/tabs";

export function TabsSection() {
  return (
    <>
      <Variant title="Default">
        <Tabs defaultValue="tab1">
          <TabsList>
            <TabsTab value="tab1">Account</TabsTab>
            <TabsTab value="tab2">Password</TabsTab>
            <TabsTab value="tab3">Settings</TabsTab>
          </TabsList>
          <TabsPanel value="tab1">
            <p className="pt-3 text-muted-foreground text-sm">
              Account settings and preferences.
            </p>
          </TabsPanel>
          <TabsPanel value="tab2">
            <p className="pt-3 text-muted-foreground text-sm">
              Change your password here.
            </p>
          </TabsPanel>
          <TabsPanel value="tab3">
            <p className="pt-3 text-muted-foreground text-sm">
              App configuration options.
            </p>
          </TabsPanel>
        </Tabs>
      </Variant>
      <Variant title="Underline variant">
        <Tabs defaultValue="tab1">
          <TabsList variant="underline">
            <TabsTab value="tab1">Account</TabsTab>
            <TabsTab value="tab2">Password</TabsTab>
            <TabsTab value="tab3">Settings</TabsTab>
          </TabsList>
        </Tabs>
      </Variant>
      <Variant title="Vertical">
        <Tabs defaultValue="tab1" orientation="vertical">
          <TabsList variant="default">
            <TabsTab value="tab1">Account</TabsTab>
            <TabsTab value="tab2">Password</TabsTab>
            <TabsTab value="tab3">Settings</TabsTab>
          </TabsList>
          <TabsPanel value="tab1">
            <p className="ps-3 text-muted-foreground text-sm">
              Account settings.
            </p>
          </TabsPanel>
        </Tabs>
      </Variant>
    </>
  );
}
