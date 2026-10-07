"use client";

import {
  BellIcon,
  FileTextIcon,
  MailIcon,
  MapPinIcon,
  MoreVerticalIcon,
  ScrollTextIcon,
  ShieldIcon,
  StarIcon,
  SwordIcon,
  UserIcon,
  WandSparklesIcon,
} from "lucide-react";

import { Variant } from "~/app/showcase/_components/section";

import { Avatar, AvatarFallback, AvatarImage } from "~/ui/avatars";
import { Badge } from "~/ui/badge";
import { Button } from "~/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "~/ui/item";

export function ItemSection() {
  return (
    <>
      <Variant title="Content Combinations">
        <ItemGroup>
          <Item>
            <ItemContent>
              <ItemTitle>Laptop Pro Max</ItemTitle>
            </ItemContent>
          </Item>
          <ItemSeparator />
          <Item>
            <ItemContent>
              <ItemTitle>Cloud Storage Pack</ItemTitle>
              <ItemDescription>
                Unlimited cloud storage subscription. Access files from any
                device, anytime.
              </ItemDescription>
            </ItemContent>
          </Item>
          <ItemSeparator />
          <Item>
            <ItemContent>
              <ItemTitle>Premium Support Plan</ItemTitle>
              <ItemDescription>
                Restores +10 productivity points. Includes 24/7 priority
                support.
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button size="sm" variant="outline">
                Use
              </Button>
              <Button aria-label="Open menu" size="sm" variant="ghost">
                <MoreVerticalIcon />
              </Button>
            </ItemActions>
          </Item>
        </ItemGroup>
      </Variant>

      <Variant title="Media Variants">
        <ItemGroup>
          <Item>
            <ItemMedia variant="icon">
              <SwordIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Performance Boost</ItemTitle>
              <ItemDescription>
                Increases output by +15 efficiency points.
              </ItemDescription>
            </ItemContent>
          </Item>
          <ItemSeparator />
          <Item>
            <ItemMedia variant="icon">
              <Avatar size="sm">
                <AvatarImage
                  alt="Alex"
                  src="https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=128&h=128&dpr=2&q=80"
                />
                <AvatarFallback>AC</AvatarFallback>
              </Avatar>
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Alex Carter</ItemTitle>
              <ItemDescription>Full-Stack Engineer — Senior</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Badge variant="outline">Team Lead</Badge>
            </ItemActions>
          </Item>
          <ItemSeparator />
          <Item>
            <ItemMedia variant="image">
              {/** biome-ignore lint/correctness/useImageSize: it's fine here */}
              {/** biome-ignore lint/performance/noImgElement: it's fine here */}
              <img
                alt="Map"
                src="https://images.unsplash.com/photo-1524661135-423995f22d0b?w=800&h=600&dpr=2&q=80"
              />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>City District Map</ItemTitle>
              <ItemDescription>
                Detailed map of the downtown district, from Central Park to
                Financial Center.
              </ItemDescription>
            </ItemContent>
          </Item>
        </ItemGroup>
      </Variant>

      <Variant title="Variants">
        <ItemGroup>
          <Item variant="default">
            <ItemMedia variant="icon">
              <ShieldIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Default</ItemTitle>
              <ItemDescription>
                Transparent background, no border
              </ItemDescription>
            </ItemContent>
          </Item>
          <Item variant="outline">
            <ItemMedia variant="icon">
              <ScrollTextIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Outline</ItemTitle>
              <ItemDescription>Visible border</ItemDescription>
            </ItemContent>
          </Item>
          <Item variant="muted">
            <ItemMedia variant="icon">
              <WandSparklesIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Muted</ItemTitle>
              <ItemDescription>Subtle background fill</ItemDescription>
            </ItemContent>
          </Item>
        </ItemGroup>
      </Variant>

      <Variant title="Sizes">
        <ItemGroup>
          <Item size="default" variant="outline">
            <ItemMedia variant="icon">
              <SwordIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Default Size</ItemTitle>
              <ItemDescription>Standard padding and gap</ItemDescription>
            </ItemContent>
          </Item>
          <Item size="sm" variant="outline">
            <ItemMedia variant="icon">
              <SwordIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Small Size</ItemTitle>
              <ItemDescription>Compact padding</ItemDescription>
            </ItemContent>
          </Item>
          <Item size="xs" variant="outline">
            <ItemMedia variant="icon">
              <SwordIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Extra Small</ItemTitle>
              <ItemDescription>Most compact</ItemDescription>
            </ItemContent>
          </Item>
        </ItemGroup>
      </Variant>

      <Variant title="Group with Separators">
        <ItemGroup>
          <Item>
            <ItemMedia variant="icon">
              <UserIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Sarah Chen</ItemTitle>
              <ItemDescription>UX Designer — Mid</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Badge>Design</Badge>
            </ItemActions>
          </Item>
          <ItemSeparator />
          <Item>
            <ItemMedia variant="icon">
              <UserIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Maya Rodriguez</ItemTitle>
              <ItemDescription>Support Lead — Senior</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Badge>Support</Badge>
            </ItemActions>
          </Item>
          <ItemSeparator />
          <Item>
            <ItemMedia variant="icon">
              <UserIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Marcus Kim</ItemTitle>
              <ItemDescription>Growth Marketer — Junior</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Badge>Marketing</Badge>
            </ItemActions>
          </Item>
        </ItemGroup>
      </Variant>

      <Variant title="As Link & With Header + Footer">
        <div className="grid grid-cols-2 gap-6">
          <Item render={<a href="#dashboard" />}>
            <ItemMedia variant="icon">
              <MapPinIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Project Dashboard</ItemTitle>
              <ItemDescription>
                Overview of your active project and team status.
              </ItemDescription>
            </ItemContent>
          </Item>
          <Item variant="outline">
            <ItemHeader>
              <div className="flex items-center gap-2">
                <FileTextIcon className="size-4 text-muted-foreground" />
                <span className="text-muted-foreground text-xs">
                  Task Board
                </span>
              </div>
              <Badge variant="secondary">Active</Badge>
            </ItemHeader>
            <ItemContent>
              <ItemTitle>Product Launch Q3</ItemTitle>
              <ItemDescription>
                Coordinate the Q3 product launch and ensure all milestones are
                met.
              </ItemDescription>
            </ItemContent>
            <ItemFooter>
              <span className="text-muted-foreground text-xs">
                Started 3 weeks ago
              </span>
              <Button size="sm" variant="outline">
                View Details
              </Button>
            </ItemFooter>
          </Item>
        </div>
      </Variant>

      <Variant title="Notification List">
        <ItemGroup>
          <Item size="sm" variant="muted">
            <ItemMedia variant="icon">
              <BellIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>
                Sync Complete
                <StarIcon className="size-3 text-warning" />
              </ItemTitle>
              <ItemDescription>Storage and credits refreshed.</ItemDescription>
            </ItemContent>
            <ItemActions>
              <span className="text-muted-foreground text-xs">2m ago</span>
            </ItemActions>
          </Item>
          <Item size="sm">
            <ItemMedia variant="icon">
              <MailIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Message from Tom</ItemTitle>
              <ItemDescription>
                Let&apos;s sync at the office tomorrow morning.
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <span className="text-muted-foreground text-xs">1h ago</span>
            </ItemActions>
          </Item>
        </ItemGroup>
      </Variant>
    </>
  );
}
