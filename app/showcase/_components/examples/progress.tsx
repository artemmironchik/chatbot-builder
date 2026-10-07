"use client";

import { Progress } from "~/ui/progress";

export function ProgressSection() {
  return (
    <>
      <Progress value={20} />
      <Progress value={60} />
      <Progress value={100} />
    </>
  );
}
