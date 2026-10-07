"use client";

import { HeartIcon, StarIcon, ZapIcon } from "lucide-react";
import { type ComponentType, useState } from "react";

import { Variant } from "~/app/showcase/_components/section";

import { Button } from "~/ui/button";
import { Rating, RatingItem } from "~/ui/rating";

import { cn } from "~/lib/cn";

export function RatingSection() {
  return (
    <>
      <Variant title="Default">
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col items-center gap-1">
            <Rating defaultValue={3}>
              {Array.from({ length: 5 }, (_, i) => (
                <RatingItem key={i} />
              ))}
            </Rating>
            <span className="text-center text-muted-foreground text-xs">
              Basic
            </span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Rating defaultValue={2.5} step={0.5}>
              {Array.from({ length: 5 }, (_, i) => (
                <RatingItem key={i} />
              ))}
            </Rating>
            <span className="text-center text-muted-foreground text-xs">
              Half steps
            </span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Rating defaultValue={4} readOnly>
              {Array.from({ length: 5 }, (_, i) => (
                <RatingItem key={i} />
              ))}
            </Rating>
            <span className="text-center text-muted-foreground text-xs">
              Read only
            </span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Rating defaultValue={3} disabled>
              {Array.from({ length: 5 }, (_, i) => (
                <RatingItem key={i} />
              ))}
            </Rating>
            <span className="text-center text-muted-foreground text-xs">
              Disabled
            </span>
          </div>
        </div>
      </Variant>
      <Variant title="Sizes">
        <div className="grid gap-3">
          <div className="flex flex-col items-center gap-1">
            <Rating defaultValue={3} size="sm">
              {Array.from({ length: 5 }, (_, i) => (
                <RatingItem key={i} />
              ))}
            </Rating>
            <span className="text-center text-muted-foreground text-xs">
              Small
            </span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Rating defaultValue={3}>
              {Array.from({ length: 5 }, (_, i) => (
                <RatingItem key={i} />
              ))}
            </Rating>
            <span className="text-center text-muted-foreground text-xs">
              Default
            </span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Rating defaultValue={3} size="lg">
              {Array.from({ length: 5 }, (_, i) => (
                <RatingItem key={i} />
              ))}
            </Rating>
            <span className="text-center text-muted-foreground text-xs">
              Large
            </span>
          </div>
        </div>
      </Variant>
      <Variant title="Controlled">
        <ControlledDemo />
      </Variant>
      <Variant title="Themes">
        <div className="grid grid-cols-2 gap-3">
          <ThemeCard
            className="text-primary"
            defaultValue={4}
            description="Classic stars"
            icon={StarIcon}
            label="Default"
          />
          <ThemeCard
            className="text-chart-4"
            defaultValue={5}
            description="Premium gold"
            icon={StarIcon}
            label="Gold"
          />
          <ThemeCard
            className="text-chart-5"
            defaultValue={5}
            description="Favorites"
            icon={HeartIcon}
            label="Heart"
          />
          <ThemeCard
            className="text-chart-1"
            defaultValue={4}
            description="Performance"
            icon={ZapIcon}
            label="Energy"
          />
        </div>
      </Variant>
    </>
  );
}

function ControlledDemo() {
  const [rating, setRating] = useState(3);

  return (
    <div className="flex flex-col gap-3">
      <Rating onValueChange={setRating} value={rating}>
        {Array.from({ length: 5 }, (_, i) => (
          <RatingItem key={i} />
        ))}
      </Rating>
      <p className="text-muted-foreground text-sm">Rating: {rating}</p>
      <div className="flex gap-2">
        <Button onClick={() => setRating(0)} size="sm" variant="outline">
          Clear
        </Button>
        <Button onClick={() => setRating(5)} size="sm" variant="outline">
          Set 5
        </Button>
        <Button onClick={() => setRating(2.5)} size="sm" variant="outline">
          Set 2.5
        </Button>
      </div>
    </div>
  );
}

function ThemeCard({
  label,
  description,
  defaultValue,
  icon: Icon,
  className,
}: {
  label: string;
  description: string;
  defaultValue: number;
  icon: ComponentType<{ className?: string }>;
  className: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border p-3">
      <span className="font-medium text-sm">{label}</span>
      <Rating className={cn("gap-1", className)} defaultValue={defaultValue}>
        {Array.from({ length: 5 }, (_, i) => (
          <RatingItem key={i}>
            <Icon className="" />
          </RatingItem>
        ))}
      </Rating>
      <span className="text-muted-foreground text-xs">{description}</span>
    </div>
  );
}
