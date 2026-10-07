import { Spinner } from "~/ui/spinner";

export function SpinnerSection() {
  return (
    <div className="flex items-center gap-4">
      <Spinner className="size-4" />
      <Spinner className="size-6" />
    </div>
  );
}
