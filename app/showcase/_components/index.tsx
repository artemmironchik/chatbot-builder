import { ShowcaseContent } from "./showcase-content";
import { SidebarNav } from "./sidebar-nav";
import { SHOWCASE_GROUPS } from "./structure";

export function Showcase() {
  return (
    <div className="container flex">
      <SidebarNav groups={SHOWCASE_GROUPS} />
      <ShowcaseContent />
    </div>
  );
}
