"use client";

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  EllipsisIcon,
  FilesIcon,
  FilmIcon,
  GitForkIcon,
  MicIcon,
  PaperclipIcon,
  SearchIcon,
  ShareIcon,
  TrashIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "lucide-react";
import { useRef } from "react";

import { Variant } from "~/app/showcase/_components/section";

import { Badge } from "~/ui/badge";
import { Button } from "~/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/ui/dropdown-menu";
import { Group, GroupSeparator, GroupText } from "~/ui/group";
import { Input } from "~/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "~/ui/input-group";
import { Label } from "~/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "~/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger } from "~/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "~/ui/tooltip";

import { useCopyToClipboard } from "~/hooks/use-copy-to-clipboard";

function FileActionsGroup({ disabled }: { disabled?: boolean }) {
  return (
    <Group aria-label="File actions">
      <Button variant="outline">
        <FilesIcon aria-hidden="true" />
        Files
      </Button>
      <GroupSeparator />
      <Button disabled={disabled} variant="outline">
        <FilmIcon aria-hidden="true" />
        Media
      </Button>
      <GroupSeparator />
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button aria-label="More options" variant="outline" />}
        >
          <EllipsisIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>Edit</DropdownMenuItem>
          <DropdownMenuItem>Archive</DropdownMenuItem>
          <DropdownMenuItem>
            <ShareIcon aria-hidden="true" />
            Share
          </DropdownMenuItem>
          <DropdownMenuItem>
            <TrashIcon aria-hidden="true" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </Group>
  );
}

function UrlCopyGroup() {
  const { copyToClipboard, isCopied } = useCopyToClipboard();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <Group aria-label="URL input">
      <Input
        aria-label="URL"
        defaultValue="https://coss.com"
        ref={inputRef}
        type="text"
      />
      <GroupSeparator />
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              aria-label="Copy"
              onClick={() => {
                if (inputRef.current) {
                  copyToClipboard(inputRef.current.value);
                }
              }}
              variant="outline"
            />
          }
        >
          {isCopied ? <CheckIcon /> : <CopyIcon />}
        </TooltipTrigger>
        <TooltipContent>Copy to clipboard</TooltipContent>
      </Tooltip>
    </Group>
  );
}

export function GroupSection() {
  return (
    <>
      <Variant title="Button Groups">
        <div className="grid grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              File actions
            </Label>
            <FileActionsGroup />
          </div>
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              With disabled
            </Label>
            <FileActionsGroup disabled />
          </div>
        </div>
      </Variant>

      <Variant title="Input Compositions">
        <div className="grid grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              Input + Button
            </Label>
            <Group>
              <Input placeholder="Search..." />
              <Button aria-label="Search">
                <SearchIcon />
              </Button>
            </Group>
          </div>
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              With copy
            </Label>
            <UrlCopyGroup />
          </div>
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              Text prefix + Input
            </Label>
            <Group>
              <GroupText>https://</GroupText>
              <Input placeholder="example.com" />
            </Group>
          </div>
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              Input + text suffix
            </Label>
            <Group>
              <Input placeholder="0.00" type="number" />
              <GroupText>USD</GroupText>
            </Group>
          </div>
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              Input + Select
            </Label>
            <Group>
              <Input placeholder="Amount..." type="number" />
              <GroupSeparator />
              <Select defaultValue="usd">
                <SelectTrigger className="w-24">
                  <span />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="usd">USD</SelectItem>
                  <SelectItem value="eur">EUR</SelectItem>
                  <SelectItem value="gbp">GBP</SelectItem>
                </SelectContent>
              </Select>
            </Group>
          </div>
        </div>
      </Variant>

      <Variant title="Vertical & Nested">
        <div className="grid grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              Vertical
            </Label>
            <Group aria-label="Zoom controls" orientation="vertical">
              <Button aria-label="Zoom in" variant="outline">
                <ZoomInIcon />
              </Button>
              <GroupSeparator orientation="horizontal" />
              <Button aria-label="Zoom out" variant="outline">
                <ZoomOutIcon />
              </Button>
            </Group>
          </div>
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              Nested groups
            </Label>
            <Group aria-label="Pagination">
              <Group aria-label="Page numbers">
                <Button className="min-w-8" variant="outline">
                  1
                </Button>
                <GroupSeparator />
                <Button className="min-w-8" variant="outline">
                  2
                </Button>
                <GroupSeparator />
                <Button className="min-w-8" variant="outline">
                  3
                </Button>
                <GroupSeparator />
                <Button className="min-w-8" variant="outline">
                  4
                </Button>
                <GroupSeparator />
                <Button className="min-w-8" variant="outline">
                  5
                </Button>
              </Group>
              <Group aria-label="Navigation">
                <Button aria-label="Previous" variant="outline">
                  <ArrowLeftIcon aria-hidden="true" />
                </Button>
                <GroupSeparator />
                <Button aria-label="Next" variant="outline">
                  <ArrowRightIcon aria-hidden="true" />
                </Button>
              </Group>
            </Group>
          </div>
        </div>
      </Variant>

      <Variant title="Advanced">
        <div className="grid grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              With popup
            </Label>
            <Popover>
              <Group aria-label="Repository actions">
                <Button variant="outline">
                  <GitForkIcon aria-hidden="true" />
                  Fork
                  <Badge variant="secondary">48</Badge>
                </Button>
                <GroupSeparator />
                <PopoverTrigger
                  render={
                    <Button aria-label="Fork options" variant="outline" />
                  }
                >
                  <ChevronDownIcon aria-hidden="true" />
                </PopoverTrigger>
              </Group>
              <PopoverContent align="end" className="w-64">
                <PopoverTitle className="text-base">
                  Existing forks
                </PopoverTitle>
                <PopoverDescription>
                  You don&apos;t have any forks of this repository.
                </PopoverDescription>
              </PopoverContent>
            </Popover>
          </div>
          <div className="flex flex-col gap-2">
            <Label render={<span />} variant="sublabel">
              With input group
            </Label>
            <Group
              aria-label="Message composer"
              className="[--radius-lg:9999px] [--radius:9999rem]"
            >
              <Group aria-label="Attachments">
                <Button aria-label="Attach file" variant="outline">
                  <PaperclipIcon aria-hidden="true" />
                </Button>
              </Group>
              <Group aria-label="Message input">
                <InputGroup>
                  <InputGroupInput placeholder="Send a message" />
                  <InputGroupAddon align="inline-end">
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <Button
                            aria-label="Voice mode"
                            size="xs"
                            variant="ghost"
                          />
                        }
                      >
                        <MicIcon aria-hidden="true" />
                      </TooltipTrigger>
                      <TooltipContent>Voice mode</TooltipContent>
                    </Tooltip>
                  </InputGroupAddon>
                </InputGroup>
              </Group>
            </Group>
          </div>
        </div>
      </Variant>
    </>
  );
}
