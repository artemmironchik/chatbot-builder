"use client";

import { CircleAlertIcon, MoreVerticalIcon, PlusIcon } from "lucide-react";

import { Variant } from "~/app/showcase/_components/section";

import { Badge } from "~/ui/badge";
import { Button } from "~/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/ui/card";
import { Input } from "~/ui/input";

export function CardSection() {
  return (
    <>
      <Variant title="Default">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>
              Create and manage your team members.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              <Input placeholder="Member name..." />
              <Input placeholder="Role..." />
            </div>
          </CardContent>
          <CardFooter className="flex gap-2">
            <Button size="sm">Save</Button>
            <Button size="sm" variant="outline">
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </Variant>

      <Variant title="With Card Action">
        <Card>
          <CardHeader>
            <CardTitle>Team Members</CardTitle>
            <CardDescription>Manage your project team.</CardDescription>
            <CardAction>
              <Button aria-label="Open menu" size="sm" variant="ghost">
                <MoreVerticalIcon />
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 text-sm">
              <div className="flex items-center justify-between">
                <span>Alex — Engineer</span>
                <Badge variant="outline">Senior</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>Sarah — Designer</span>
                <Badge variant="outline">Mid</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>Maya — Support</span>
                <Badge variant="outline">Senior</Badge>
              </div>
            </div>
          </CardContent>
          <CardFooter className="gap-2">
            <Button size="sm">
              <PlusIcon />
              Add Member
            </Button>
          </CardFooter>
        </Card>
      </Variant>

      <Variant title="Muted Footer">
        <Card>
          <CardHeader>
            <CardTitle>Project Settings</CardTitle>
            <CardDescription>
              Configure your project preferences.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              <Input placeholder="Project name..." />
              <Input placeholder="Environment..." />
            </div>
          </CardContent>
          <CardFooter className="gap-2" variant="muted">
            <Button size="sm">Save</Button>
            <Button size="sm" variant="ghost">
              Reset
            </Button>
          </CardFooter>
        </Card>
      </Variant>

      <Variant title="Muted Footer with Info">
        <Card>
          <CardHeader>
            <CardTitle>Session Log</CardTitle>
            <CardDescription>
              Record notes from your latest session.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              <Input placeholder="Session title..." />
            </div>
          </CardContent>
          <CardFooter variant="muted">
            <div className="flex gap-1 text-muted-foreground text-xs">
              <CircleAlertIcon className="size-3 h-lh shrink-0" />
              <p>Auto-saves every 30 seconds.</p>
            </div>
          </CardFooter>
        </Card>
      </Variant>
    </>
  );
}
