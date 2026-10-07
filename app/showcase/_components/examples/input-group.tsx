"use client";

import { MailIcon, SearchIcon } from "lucide-react";

import { Variant } from "~/app/showcase/_components/section";

import { Button } from "~/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "~/ui/input-group";
import { Label } from "~/ui/label";

export function InputGroupSection() {
  return (
    <>
      <Variant title="Inline Start (default)">
        <InputGroup>
          <InputGroupAddon>
            <MailIcon />
          </InputGroupAddon>
          <InputGroupInput placeholder="Email address..." />
        </InputGroup>
      </Variant>
      <Variant title="Inline End">
        <InputGroup>
          <InputGroupInput placeholder="Search..." />
          <InputGroupAddon align="inline-end">
            <SearchIcon />
          </InputGroupAddon>
        </InputGroup>
      </Variant>
      <Variant title="Text Addon">
        <InputGroup>
          <InputGroupAddon>https://</InputGroupAddon>
          <InputGroupInput placeholder="example.com" />
        </InputGroup>
      </Variant>
      <Variant title="With Button">
        <InputGroup>
          <InputGroupInput placeholder="Search..." />
          <InputGroupAddon align="inline-end">
            <Button aria-label="Search" size="xs">
              <SearchIcon />
            </Button>
          </InputGroupAddon>
        </InputGroup>
      </Variant>
      <Variant title="Block Start">
        <InputGroup>
          <InputGroupAddon align="block-start">
            <Label>Full Name</Label>
          </InputGroupAddon>
          <InputGroupInput placeholder="Enter name..." />
        </InputGroup>
      </Variant>
      <Variant title="Block End">
        <InputGroup>
          <InputGroupInput placeholder="Enter value..." />
          <InputGroupAddon align="block-end">
            <p className="text-muted-foreground text-xs">
              Helper text below the input
            </p>
          </InputGroupAddon>
        </InputGroup>
      </Variant>
    </>
  );
}
