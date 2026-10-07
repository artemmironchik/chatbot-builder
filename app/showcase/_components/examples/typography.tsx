"use client";

import { Variant } from "~/app/showcase/_components/section";

import { Label } from "~/ui/label";

export function TypographySection() {
  return (
    <>
      <Variant title="Headings">
        <div className="max-w-prose space-y-3">
          <h1 className="font-extrabold text-4xl tracking-tight lg:text-5xl">
            Heading 1
          </h1>
          <h2 className="border-b pb-2 font-semibold text-3xl tracking-tight first:mt-0">
            Heading 2
          </h2>
          <h3 className="font-semibold text-2xl tracking-tight">Heading 3</h3>
          <h4 className="font-semibold text-xl tracking-tight">Heading 4</h4>
        </div>
      </Variant>

      <Variant title="Paragraph & Blockquote">
        <div className="grid max-w-4xl grid-cols-2 gap-8">
          <p className="leading-7">
            The king, seeing how much happier his subjects were, realized the
            error of his ways and repealed the joke tax.
          </p>
          <blockquote className="border-l-2 ps-6 italic">
            {
              "“After all,” he said, “everyone enjoys a good joke, so it’s only fair that they should pay for the privilege.”"
            }
          </blockquote>
        </div>
      </Variant>

      <Variant title="Table & List">
        <div className="grid max-w-4xl grid-cols-2 gap-8">
          <div className="w-full overflow-y-auto">
            <table className="w-full">
              <thead>
                <tr className="m-0 border-t p-0 even:bg-muted">
                  <th className="border px-4 py-2 text-left font-bold [[align=center]]:text-center [[align=right]]:text-right">
                    {"King’s Treasury"}
                  </th>
                  <th className="border px-4 py-2 text-left font-bold [[align=center]]:text-center [[align=right]]:text-right">
                    {"People’s Happiness"}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="m-0 border-t p-0 even:bg-muted">
                  <td className="border px-4 py-2 text-left [[align=center]]:text-center [[align=right]]:text-right">
                    Empty
                  </td>
                  <td className="border px-4 py-2 text-left [[align=center]]:text-center [[align=right]]:text-right">
                    Overflowing
                  </td>
                </tr>
                <tr className="m-0 border-t p-0 even:bg-muted">
                  <td className="border px-4 py-2 text-left [[align=center]]:text-center [[align=right]]:text-right">
                    Modest
                  </td>
                  <td className="border px-4 py-2 text-left [[align=center]]:text-center [[align=right]]:text-right">
                    Satisfied
                  </td>
                </tr>
                <tr className="m-0 border-t p-0 even:bg-muted">
                  <td className="border px-4 py-2 text-left [[align=center]]:text-center [[align=right]]:text-right">
                    Full
                  </td>
                  <td className="border px-4 py-2 text-left [[align=center]]:text-center [[align=right]]:text-right">
                    Ecstatic
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <ul className="ms-6 list-disc [&>li]:mt-2">
            <li>1st level of puns: 5 gold coins</li>
            <li>2nd level of jokes: 10 gold coins</li>
            <li>3rd level of one-liners: 20 gold coins</li>
          </ul>
        </div>
      </Variant>

      <Variant title="Text Treatments">
        <div className="grid max-w-3xl grid-cols-2 gap-x-12 gap-y-5">
          <div className="flex flex-col gap-1">
            <Label render={<span />} variant="sublabel">
              Lead
            </Label>
            <p className="text-muted-foreground text-xl">
              A modal dialog that interrupts with important content.
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <Label render={<span />} variant="sublabel">
              Large
            </Label>
            <div className="font-semibold text-lg">
              Are you absolutely sure?
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <Label render={<span />} variant="sublabel">
              Small
            </Label>
            <small className="font-medium text-sm leading-none">
              Email address
            </small>
          </div>
          <div className="flex flex-col gap-1">
            <Label render={<span />} variant="sublabel">
              Muted
            </Label>
            <p className="text-muted-foreground text-sm">
              Enter your email address.
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <Label render={<span />} variant="sublabel">
              Inline Code
            </Label>
            <p className="text-sm">
              Use the{" "}
              <code className="relative rounded bg-muted px-1 py-0.5 font-mono font-semibold text-sm">
                @apply
              </code>{" "}
              directive to inline utility classes.
            </p>
          </div>
        </div>
      </Variant>
    </>
  );
}
