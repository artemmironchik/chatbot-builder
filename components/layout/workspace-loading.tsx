import styles from "~/components/layout/workspace-loading.module.css";

import { cn } from "~/lib/cn";

export function WorkspaceLoading({
  className,
  label = "Loading workspace…",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <div
      aria-live="polite"
      className={cn(
        // Layout & Size
        "flex min-h-80 flex-1 items-center justify-center px-6 py-12",
        className
      )}
      role="status"
    >
      <div className="flex flex-col items-center gap-5 text-center">
        <div aria-hidden="true" className={styles.cubes}>
          {["first", "second", "third"].map((cube) => (
            <span className={styles.cube} key={cube}>
              <span className={styles.front} />
              <span className={styles.top} />
              <span className={styles.side} />
            </span>
          ))}
        </div>
        <p className="font-medium text-sm">{label}</p>
      </div>
    </div>
  );
}
