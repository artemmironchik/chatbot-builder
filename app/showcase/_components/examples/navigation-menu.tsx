"use client";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "~/ui/navigation-menu";

export function NavigationMenuSection() {
  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Getting Started</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-100 gap-3 p-4 md:w-[500px] md:grid-cols-2">
              <li>
                <NavigationMenuLink href="#">
                  <div className="flex flex-col gap-1">
                    <span className="font-medium text-sm">Introduction</span>
                    <span className="text-muted-foreground text-xs">
                      Re-usable components built with Base UI and Tailwind.
                    </span>
                  </div>
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#">
                  <div className="flex flex-col gap-1">
                    <span className="font-medium text-sm">Installation</span>
                    <span className="text-muted-foreground text-xs">
                      How to install dependencies and structure your app.
                    </span>
                  </div>
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#">
                  <div className="flex flex-col gap-1">
                    <span className="font-medium text-sm">Typography</span>
                    <span className="text-muted-foreground text-xs">
                      Styles for headings, paragraphs, lists, and more.
                    </span>
                  </div>
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#">
                  <div className="flex flex-col gap-1">
                    <span className="font-medium text-sm">Theming</span>
                    <span className="text-muted-foreground text-xs">
                      Customize colors, spacing, and design tokens.
                    </span>
                  </div>
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Components</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-100 gap-3 p-4 md:w-[500px] md:grid-cols-2">
              <li>
                <NavigationMenuLink href="#">
                  <div className="flex flex-col gap-1">
                    <span className="font-medium text-sm">Button</span>
                    <span className="text-muted-foreground text-xs">
                      Interactive button with variants and sizes.
                    </span>
                  </div>
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#">
                  <div className="flex flex-col gap-1">
                    <span className="font-medium text-sm">Dialog</span>
                    <span className="text-muted-foreground text-xs">
                      Modal dialog with backdrop and focus trap.
                    </span>
                  </div>
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#">
                  <div className="flex flex-col gap-1">
                    <span className="font-medium text-sm">Select</span>
                    <span className="text-muted-foreground text-xs">
                      Dropdown selection with search and groups.
                    </span>
                  </div>
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#">
                  <div className="flex flex-col gap-1">
                    <span className="font-medium text-sm">Tabs</span>
                    <span className="text-muted-foreground text-xs">
                      Tabbed interface with keyboard navigation.
                    </span>
                  </div>
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink className={navigationMenuTriggerStyle()} href="#">
            Documentation
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
