"use client";

import { Variant } from "~/app/showcase/_components/section";

import { Button } from "~/ui/button";
import { toasts } from "~/ui/toast";
import { toast } from "~/ui/toast-helpers";

export function ToastSection() {
  return (
    <>
      <Variant title="Types">
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => toast("Reminder set")} variant="outline">
            Default
          </Button>
          <Button
            onClick={() => toast.success("Profile saved")}
            variant="outline"
          >
            Success
          </Button>
          <Button
            onClick={() => toast.error("Failed to save")}
            variant="outline"
          >
            Error
          </Button>
          <Button
            onClick={() => toast.info("Update available")}
            variant="outline"
          >
            Info
          </Button>
          <Button
            onClick={() => toast.warning("Low disk space")}
            variant="outline"
          >
            Warning
          </Button>
          <Button onClick={() => toast.loading("Uploading…")} variant="outline">
            Loading
          </Button>
        </div>
      </Variant>

      <Variant title="With Description">
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() =>
              toast.success("Changes published", {
                description: "Your changes are now live on production.",
              })
            }
            variant="outline"
          >
            Published
          </Button>
          <Button
            onClick={() =>
              toast.error("Upload failed", {
                description: "File exceeds the 10 MB limit.",
              })
            }
            variant="outline"
          >
            Upload error
          </Button>
        </div>
      </Variant>

      <Variant title="With Action">
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() =>
              toasts.add({
                actionProps: { children: "Undo" },
                title: "Message deleted",
                type: "success",
              })
            }
            variant="outline"
          >
            Delete message
          </Button>
          <Button
            onClick={() =>
              toasts.add({
                actionProps: { children: "Restore" },
                title: "Subscription cancelled",
                type: "info",
              })
            }
            variant="outline"
          >
            Cancel subscription
          </Button>
        </div>
      </Variant>

      <Variant title="Loading → Resolved">
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => {
              const id = toast.loading("Deploying…");
              setTimeout(() => {
                toast.dismiss(id);
                toast.success("Deployed to production");
              }, 2000);
            }}
            variant="outline"
          >
            Deploy (success)
          </Button>
          <Button
            onClick={() => {
              const id = toast.loading("Saving…");
              setTimeout(() => {
                toast.dismiss(id);
                toast.error("Save failed", {
                  description: "Server returned 500.",
                });
              }, 2000);
            }}
            variant="outline"
          >
            Save (fail)
          </Button>
        </div>
      </Variant>
    </>
  );
}
