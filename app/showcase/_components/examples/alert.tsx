"use client";

import {
  CheckCircle2Icon,
  CircleAlertIcon,
  InfoIcon,
  TriangleAlertIcon,
} from "lucide-react";

import { Alert, AlertAction, AlertDescription, AlertTitle } from "~/ui/alert";
import { Button } from "~/ui/button";

export function AlertSection() {
  return (
    <>
      {/* Basic variants */}
      <Alert>
        <AlertTitle>Heads up!</AlertTitle>
        <AlertDescription>
          Base UI components are now available.
        </AlertDescription>
      </Alert>
      <Alert variant="info">
        <AlertTitle>Info</AlertTitle>
        <AlertDescription>New role templates available.</AlertDescription>
      </Alert>
      <Alert variant="success">
        <AlertTitle>Success</AlertTitle>
        <AlertDescription>Profile saved.</AlertDescription>
      </Alert>
      <Alert variant="warning">
        <AlertTitle>Warning</AlertTitle>
        <AlertDescription>Low storage space!</AlertDescription>
      </Alert>
      <Alert variant="error">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          Session expired. Please log in again.
        </AlertDescription>
      </Alert>

      {/* Soft variants */}
      <Alert soft variant="info">
        <AlertTitle>Info</AlertTitle>
        <AlertDescription>New role templates available.</AlertDescription>
      </Alert>
      <Alert soft variant="success">
        <AlertTitle>Success</AlertTitle>
        <AlertDescription>Profile saved.</AlertDescription>
      </Alert>
      <Alert soft variant="warning">
        <AlertTitle>Warning</AlertTitle>
        <AlertDescription>Low storage space!</AlertDescription>
      </Alert>
      <Alert soft variant="error">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          Session expired. Please log in again.
        </AlertDescription>
      </Alert>

      {/* With icons */}
      <Alert variant="success">
        <CheckCircle2Icon />
        <AlertTitle>Payment successful</AlertTitle>
        <AlertDescription>
          Your payment of $500 has been processed. A receipt has been sent to
          your organization.
        </AlertDescription>
      </Alert>
      <Alert variant="info">
        <InfoIcon />
        <AlertTitle>New feature available</AlertTitle>
        <AlertDescription>
          Dark mode support has been added. Enable it in your account settings.
        </AlertDescription>
      </Alert>
      <Alert variant="warning">
        <TriangleAlertIcon />
        <AlertTitle>Subscription expiring</AlertTitle>
        <AlertDescription>
          Your organization membership expires in 3 days. Renew now to avoid
          losing access.
        </AlertDescription>
      </Alert>
      <Alert variant="error">
        <CircleAlertIcon />
        <AlertTitle>Transaction failed</AlertTitle>
        <AlertDescription>
          Your payment could not be processed. Please check your payment method
          and try again.
        </AlertDescription>
      </Alert>

      {/* With icons — soft */}
      <Alert soft variant="success">
        <CheckCircle2Icon />
        <AlertTitle>Profile saved</AlertTitle>
        <AlertDescription>
          All changes to your profile have been saved successfully.
        </AlertDescription>
      </Alert>
      <Alert soft variant="error">
        <CircleAlertIcon />
        <AlertTitle>Connection lost</AlertTitle>
        <AlertDescription>
          Unable to reach the server. Check your network and try again.
        </AlertDescription>
      </Alert>

      {/* With action button */}
      <Alert variant="info">
        <InfoIcon />
        <AlertTitle>Dark mode is now available</AlertTitle>
        <AlertDescription>
          Enable it under your profile settings to get started.
        </AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline">
            Enable
          </Button>
        </AlertAction>
      </Alert>
      <Alert variant="warning">
        <TriangleAlertIcon />
        <AlertTitle>Unsaved changes</AlertTitle>
        <AlertDescription>
          You have unsaved changes to your profile.
        </AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline">
            Discard
          </Button>
          <Button size="sm">Save</Button>
        </AlertAction>
      </Alert>
      <Alert variant="error">
        <CircleAlertIcon />
        <AlertTitle>Session expired</AlertTitle>
        <AlertDescription>
          Your session has timed out. Please log in again to continue.
        </AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline">
            Log in
          </Button>
        </AlertAction>
      </Alert>

      {/* Description only (no title) */}
      <Alert>
        <InfoIcon />
        <AlertDescription>
          Tip: You can press Ctrl+S to quick-save your profile.
        </AlertDescription>
      </Alert>
    </>
  );
}
