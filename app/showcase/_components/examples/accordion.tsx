"use client";

import { Variant } from "~/app/showcase/_components/section";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/ui/accordion";

export function AccordionSection() {
  return (
    <>
      <Accordion defaultValue={["item-1"]}>
        <AccordionItem value="item-1">
          <AccordionTrigger>What is Base UI?</AccordionTrigger>
          <AccordionContent>
            A headless React component library by MUI with zero CSS.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-2">
          <AccordionTrigger>How is it styled?</AccordionTrigger>
          <AccordionContent>
            Using Tailwind CSS utility classes via className props.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-3">
          <AccordionTrigger>Is it production ready?</AccordionTrigger>
          <AccordionContent>
            Yes, Base UI v1.3.0 is stable with 35+ components.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      <Variant title="Multiple open">
        <Accordion defaultValue={["item-1", "item-2"]} multiple>
          <AccordionItem value="item-1">
            <AccordionTrigger>First item</AccordionTrigger>
            <AccordionContent>Both items can be open at once.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-2">
            <AccordionTrigger>Second item</AccordionTrigger>
            <AccordionContent>This is the second open item.</AccordionContent>
          </AccordionItem>
        </Accordion>
      </Variant>
    </>
  );
}
