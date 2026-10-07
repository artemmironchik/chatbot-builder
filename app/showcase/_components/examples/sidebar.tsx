"use client";

import {
  BookOpenIcon,
  CalendarIcon,
  CommandIcon,
  HomeIcon,
  InboxIcon,
  LifeBuoyIcon,
  MoreHorizontalIcon,
  PlusIcon,
  SearchIcon,
  SendIcon,
  SettingsIcon,
  Trash2Icon,
  User2Icon,
  XIcon,
} from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import { Variant } from "~/app/showcase/_components/section";

import { Button } from "~/ui/button";
import {
  Dialog,
  DialogOverlay,
  DialogPortal,
  DialogPrimitive,
  DialogTrigger,
} from "~/ui/dialog";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
} from "~/ui/sidebar";

import { cn } from "~/lib/cn";

const SKELETON_KEYS = ["sk-a", "sk-b", "sk-c"] as const;

type SidebarConfig = Pick<
  ComponentProps<typeof Sidebar>,
  "side" | "variant" | "collapsible"
>;

export function SidebarSection() {
  return (
    <>
      <Variant title="Default · offcanvas">
        <SidebarDemo
          collapsible="offcanvas"
          description="Slides fully off-screen when collapsed (Mod+B). Default behavior."
          trigger="Open offcanvas"
          variant="sidebar"
        />
      </Variant>
      <Variant title="Icon collapsible">
        <SidebarDemo
          collapsible="icon"
          description="Collapses to a 3rem icon rail. Multi-line text & input hide via group-data."
          trigger="Open icon-rail"
          variant="sidebar"
        />
      </Variant>
      <Variant title="Floating">
        <SidebarDemo
          collapsible="icon"
          description="Detached card with rounded border, padded from edges."
          trigger="Open floating"
          variant="floating"
        />
      </Variant>
      <Variant title="Inset">
        <SidebarDemo
          collapsible="icon"
          description="Main content rendered as inset card; sidebar fills the page edge."
          trigger="Open inset"
          variant="inset"
        />
      </Variant>
      <Variant title="Right side">
        <SidebarDemo
          collapsible="offcanvas"
          description="Sidebar docked to the right edge."
          side="right"
          trigger="Open right"
          variant="sidebar"
        />
      </Variant>
      <Variant title="Non-collapsible">
        <SidebarDemo
          collapsible="none"
          description="Always visible. Trigger and Mod+B are no-ops."
          trigger="Open fixed"
          variant="sidebar"
        />
      </Variant>
    </>
  );
}

function SidebarDemo({
  trigger,
  description,
  ...config
}: SidebarConfig & {
  trigger: string;
  description: string;
}) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        {trigger}
      </DialogTrigger>
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Popup
          className={cn(
            "fixed inset-0 z-50 bg-background outline-none",
            "transition-opacity duration-200",
            "data-ending-style:opacity-0 data-starting-style:opacity-0"
          )}
        >
          <DialogPrimitive.Title className="sr-only">
            {trigger}
          </DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            {description}
          </DialogPrimitive.Description>
          <SidebarShowcase config={config} description={description} />
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  );
}

function SidebarShowcase({
  config,
  description,
}: {
  config: SidebarConfig;
  description: string;
}) {
  const isFixed = config.collapsible === "none";
  return (
    <SidebarProvider className="h-screen min-h-0" persist={false}>
      <Sidebar {...config}>
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" tooltip="Acme Inc">
                <CommandIcon />
                <IconCollapseHidden className="grid flex-1 text-left leading-tight">
                  <span className="truncate font-semibold text-sm">
                    Acme Inc
                  </span>
                  <span className="truncate text-muted-foreground text-xs">
                    Enterprise
                  </span>
                </IconCollapseHidden>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <IconCollapseHidden>
            <SidebarInput placeholder="Search…" />
          </IconCollapseHidden>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarGroupAction title="Add">
              <PlusIcon />
            </SidebarGroupAction>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive tooltip="Dashboard">
                    <HomeIcon />
                    <span>Dashboard</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>12</SidebarMenuBadge>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Inbox">
                    <InboxIcon />
                    <span>Inbox</span>
                  </SidebarMenuButton>
                  <SidebarMenuAction showOnHover title="More">
                    <MoreHorizontalIcon />
                  </SidebarMenuAction>
                  <SidebarMenuBadge>3</SidebarMenuBadge>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Calendar">
                    <CalendarIcon />
                    <span>Calendar</span>
                  </SidebarMenuButton>
                  <SidebarMenuSub>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#" isActive>
                        <span>Today</span>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#">
                        <span>Upcoming</span>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#" size="sm">
                        <span>Archive</span>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  </SidebarMenuSub>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarSeparator />

          <SidebarGroup>
            <SidebarGroupLabel>Resources</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Documentation">
                    <BookOpenIcon />
                    <span>Documentation</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Search">
                    <SearchIcon />
                    <span>Search</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Trash">
                    <Trash2Icon />
                    <span>Trash</span>
                  </SidebarMenuButton>
                  <SidebarMenuAction showOnHover title="Empty">
                    <XIcon />
                  </SidebarMenuAction>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <IconCollapseHidden>
            <SidebarSeparator />
            <SidebarGroup>
              <SidebarGroupLabel>Loading</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {SKELETON_KEYS.map((key) => (
                    <SidebarMenuItem key={key}>
                      <SidebarMenuSkeleton showIcon />
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </IconCollapseHidden>
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Support">
                <LifeBuoyIcon />
                <span>Support</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Feedback">
                <SendIcon />
                <span>Feedback</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" tooltip="Margaret Welsh">
                <User2Icon />
                <IconCollapseHidden className="grid flex-1 text-left leading-tight">
                  <span className="truncate font-medium text-sm">
                    Margaret Welsh
                  </span>
                  <span className="truncate text-muted-foreground text-xs">
                    m@example.com
                  </span>
                </IconCollapseHidden>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>

        <SidebarRail />
      </Sidebar>

      <SidebarInset>
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
          {!isFixed && <SidebarTrigger />}
          <SettingsIcon className="size-4 text-muted-foreground" />
          <span className="text-muted-foreground text-sm">
            {isFixed ? "Fixed sidebar" : "Toggle (Mod+B)"}
          </span>
          <DialogPrimitive.Close
            aria-label="Close demo"
            className="ms-auto"
            render={<Button size="sm" variant="ghost" />}
          >
            <XIcon />
            Close
          </DialogPrimitive.Close>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-6">
          <h2 className="font-semibold text-lg">Workspace</h2>
          <p className="max-w-prose text-muted-foreground text-sm">
            {description}
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <DemoCard hint="Inset content sample." label="Cards" />
            <DemoCard hint="Group, menu & sub-menu above." label="Tasks" />
            <DemoCard hint="Badges & actions on hover." label="Activity" />
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

function IconCollapseHidden({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("group-data-[collapsible=icon]:hidden", className)}>
      {children}
    </div>
  );
}

function DemoCard({ label, hint }: { label: string; hint: string }) {
  return (
    <div className="rounded-lg border p-4">
      <p className="font-medium text-sm">{label}</p>
      <p className="text-muted-foreground text-xs">{hint}</p>
    </div>
  );
}
