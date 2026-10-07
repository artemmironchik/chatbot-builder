"use client";

import { ArrowRightIcon, MailIcon, PlusIcon } from "lucide-react";

import { Variant } from "~/app/showcase/_components/section";

import { Button } from "~/ui/button";

const VARIANTS = [
  { label: "Default", value: "default" },
  { label: "Secondary", value: "secondary" },
  { label: "Outline", value: "outline" },
  { label: "Ghost", value: "ghost" },
  { label: "Destructive", value: "destructive" },
  { label: "Destr. Outline", value: "destructive-outline" },
  { label: "Link", value: "link" },
] as const;

const SIZES = [
  { label: "XS", value: "xs" },
  { label: "SM", value: "sm" },
  { label: "Default", value: "default" },
  { label: "LG", value: "lg" },
  { label: "XL", value: "xl" },
] as const;

const STATE_HEAD =
  "pb-2 text-left font-medium text-[0.625rem] text-muted-foreground uppercase tracking-wider";

export function ButtonSection() {
  return (
    <>
      <Variant title="Variants & States">
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-x-3 border-spacing-y-1.5">
            <thead>
              <tr>
                <th className={STATE_HEAD} />
                <th className={STATE_HEAD}>Default</th>
                <th className={STATE_HEAD}>Disabled</th>
                <th className={STATE_HEAD}>Loading</th>
                <th className={STATE_HEAD}>Loading (icon)</th>
                <th className={STATE_HEAD}>Loading + Icon</th>
                <th className={STATE_HEAD}>Loading + Icon (end)</th>
              </tr>
            </thead>
            <tbody>
              {VARIANTS.map(({ value, label }) => (
                <tr key={value}>
                  <td className="pr-3 text-muted-foreground text-xs">
                    {label}
                  </td>
                  <td>
                    <Button variant={value}>Save</Button>
                  </td>
                  <td>
                    <Button disabled variant={value}>
                      Save
                    </Button>
                  </td>
                  <td>
                    <Button loading variant={value}>
                      Save
                    </Button>
                  </td>
                  <td>
                    <Button aria-label="Add" loading variant={value}>
                      <PlusIcon data-icon />
                    </Button>
                  </td>
                  <td>
                    <Button loading variant={value}>
                      <MailIcon data-icon="inline-start" />
                      Email
                    </Button>
                  </td>
                  <td>
                    <Button loading variant={value}>
                      Next
                      <ArrowRightIcon data-icon="inline-end" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Variant>

      <Variant title="Sizes">
        <div className="flex items-center gap-2 overflow-x-auto">
          {SIZES.map(({ value, label }) => (
            <Button key={value} size={value}>
              {label}
            </Button>
          ))}
        </div>
      </Variant>
    </>
  );
}
