"use client";

import { useRef, useState } from "react";

import { Variant } from "~/app/showcase/_components/section";

import { Button } from "~/ui/button";
import {
  Mention,
  type MentionApi,
  MentionContent,
  MentionInput,
  MentionItem,
  MentionLabel,
} from "~/ui/mention";

const USERS = [
  { id: "alice", name: "Alice Johnson", role: "Designer" },
  { id: "bob", name: "Bob Smith", role: "Engineer" },
  { id: "charlie", name: "Charlie Kim", role: "PM" },
  { id: "diana", name: "Diana Patel", role: "Engineer" },
  { id: "evan", name: "Evan Brown", role: "Marketer" },
  { id: "farah", name: "Farah Ali", role: "Support" },
] as const;

const CHANNELS = [
  { id: "general", label: "general" },
  { id: "random", label: "random" },
  { id: "design", label: "design" },
  { id: "engineering", label: "engineering" },
  { id: "marketing", label: "marketing" },
  { id: "support", label: "support" },
] as const;

export function MentionSection() {
  return (
    <>
      <Variant title="Default">
        <Mention>
          <MentionInput placeholder="Type @ to mention..." />
          <MentionContent>
            {USERS.map((u) => (
              <MentionItem key={u.id} label={u.name} value={u.id}>
                <span className="font-medium">{u.name}</span>
                <span className="text-muted-foreground text-xs">{u.role}</span>
              </MentionItem>
            ))}
          </MentionContent>
        </Mention>
      </Variant>

      <Variant title="With Label + Highlighter">
        <Mention
          defaultTemplate="Hey @alice, can you review with @bob?"
          defaultValue={["alice", "bob"]}
        >
          <MentionLabel>Reviewers</MentionLabel>
          <MentionInput placeholder="Mention teammates..." />
          <MentionContent>
            {USERS.map((u) => (
              <MentionItem key={u.id} label={u.name} value={u.id}>
                {u.name}
              </MentionItem>
            ))}
          </MentionContent>
        </Mention>
      </Variant>

      <Variant title="Badge Variant: outline">
        <Mention
          defaultTemplate="Hey @alice, can you review with @bob?"
          defaultValue={["alice", "bob"]}
          tagVariant="outline"
        >
          <MentionLabel>Reviewers (outline chip)</MentionLabel>
          <MentionInput placeholder="Mention teammates..." />
          <MentionContent>
            {USERS.map((u) => (
              <MentionItem key={u.id} label={u.name} value={u.id}>
                {u.name}
              </MentionItem>
            ))}
          </MentionContent>
        </Mention>
      </Variant>

      <Variant title="Textarea (comment composer)">
        <Mention>
          <MentionInput
            className="min-h-20"
            multiline
            placeholder="Write a comment... type @ to mention"
          />
          <MentionContent>
            {USERS.map((u) => (
              <MentionItem key={u.id} label={u.name} value={u.id}>
                {u.name}
              </MentionItem>
            ))}
          </MentionContent>
        </Mention>
      </Variant>

      <Variant title="Custom Trigger (#)">
        <Mention trigger="#">
          <MentionInput placeholder="Type # to pick a channel..." />
          <MentionContent>
            {CHANNELS.map((c) => (
              <MentionItem key={c.id} value={c.id}>
                #{c.label}
              </MentionItem>
            ))}
          </MentionContent>
        </Mention>
      </Variant>

      <Variant title="Custom Filter (fuzzy, prefix-first)">
        <Mention onFilter={fuzzyPrefixFilter}>
          <MentionInput placeholder="Fuzzy: 'eng' matches engineers..." />
          <MentionContent>
            {USERS.map((u) => (
              <MentionItem
                key={u.id}
                label={`${u.name} ${u.role}`}
                value={u.id}
              >
                <span className="font-medium">{u.name}</span>
                <span className="text-muted-foreground text-xs">{u.role}</span>
              </MentionItem>
            ))}
          </MentionContent>
        </Mention>
      </Variant>

      <Variant title="Exact Match">
        <Mention exactMatch>
          <MentionInput placeholder="Only prefix matches..." />
          <MentionContent>
            {USERS.map((u) => (
              <MentionItem key={u.id} label={u.name} value={u.id}>
                {u.name}
              </MentionItem>
            ))}
          </MentionContent>
        </Mention>
      </Variant>

      <Variant title="Loop + Modal">
        <div className="max-h-40 overflow-auto rounded-md border p-3">
          <Mention loop modal>
            <MentionInput placeholder="Arrow keys loop; body scroll locks..." />
            <MentionContent>
              {USERS.map((u) => (
                <MentionItem key={u.id} label={u.name} value={u.id}>
                  {u.name}
                </MentionItem>
              ))}
            </MentionContent>
          </Mention>
          <p className="mt-3 text-muted-foreground text-xs">
            Scroll area — body scroll locks while menu is open.
          </p>
        </div>
      </Variant>

      <Variant title="Controlled">
        <ControlledMention />
      </Variant>

      <Variant title="Disabled">
        <Mention defaultTemplate="@alice" defaultValue={["alice"]} disabled>
          <MentionInput />
          <MentionContent>
            {USERS.map((u) => (
              <MentionItem key={u.id} label={u.name} value={u.id}>
                {u.name}
              </MentionItem>
            ))}
          </MentionContent>
        </Mention>
      </Variant>

      <Variant title="Read-only">
        <Mention
          defaultTemplate="Ping @bob about the launch."
          defaultValue={["bob"]}
          readonly
        >
          <MentionInput />
          <MentionContent>
            {USERS.map((u) => (
              <MentionItem key={u.id} label={u.name} value={u.id}>
                {u.name}
              </MentionItem>
            ))}
          </MentionContent>
        </Mention>
      </Variant>

      <Variant title="Form Integration">
        <FormMention />
      </Variant>

      <Variant title="Imperative apiRef">
        <ApiRefMention />
      </Variant>
    </>
  );
}

function fuzzyPrefixFilter(options: string[], term: string): string[] {
  const q = term.toLowerCase();
  if (!q) return options;
  const prefix: string[] = [];
  const contains: string[] = [];
  for (const opt of options) {
    const lower = opt.toLowerCase();
    if (lower.startsWith(q)) prefix.push(opt);
    else if (lower.includes(q)) contains.push(opt);
  }
  return [...prefix, ...contains];
}

function ControlledMention() {
  const [value, setValue] = useState<string[]>(["alice"]);
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <Mention
        defaultTemplate="Hi @alice"
        onOpenChange={setOpen}
        onValueChange={setValue}
        open={open}
        value={value}
      >
        <MentionInput placeholder="Controlled..." />
        <MentionContent>
          {USERS.map((u) => (
            <MentionItem key={u.id} label={u.name} value={u.id}>
              {u.name}
            </MentionItem>
          ))}
        </MentionContent>
      </Mention>
      <p className="text-muted-foreground text-xs">
        Selected: {value.length > 0 ? value.join(", ") : "(none)"}
      </p>
    </div>
  );
}

function FormMention() {
  const [submitted, setSubmitted] = useState<string | null>(null);
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        setSubmitted(String(data.get("mentions") ?? ""));
      }}
    >
      <Mention name="mentions">
        <MentionInput placeholder="Mention and submit..." />
        <MentionContent>
          {USERS.map((u) => (
            <MentionItem key={u.id} label={u.name} value={u.id}>
              {u.name}
            </MentionItem>
          ))}
        </MentionContent>
      </Mention>
      {submitted !== null && (
        <p className="text-muted-foreground text-xs">
          Submitted: mentions={submitted || "(empty)"}
        </p>
      )}
      <Button className="self-start" size="sm" type="submit">
        Submit
      </Button>
    </form>
  );
}

function ApiRefMention() {
  const apiRef = useRef<MentionApi>(null);

  return (
    <div className="flex flex-col gap-2">
      <Mention apiRef={apiRef}>
        <MentionInput placeholder="Use the buttons below..." />
        <MentionContent>
          {USERS.map((u) => (
            <MentionItem key={u.id} label={u.name} value={u.id}>
              {u.name}
            </MentionItem>
          ))}
        </MentionContent>
      </Mention>
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => apiRef.current?.add("charlie")}
          size="sm"
          variant="outline"
        >
          add("charlie")
        </Button>
        <Button
          onClick={() => apiRef.current?.clear()}
          size="sm"
          variant="outline"
        >
          clear()
        </Button>
        <Button
          onClick={() => apiRef.current?.focus()}
          size="sm"
          variant="outline"
        >
          focus()
        </Button>
      </div>
    </div>
  );
}
