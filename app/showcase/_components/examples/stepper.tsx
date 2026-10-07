"use client";

import { Variant } from "~/app/showcase/_components/section";

import {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperNext,
  StepperPrev,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "~/ui/stepper";

const horizontalSteps = [
  {
    description: "Create your account and verify email",
    title: "Account Setup",
    value: "account",
  },
  {
    description: "Add your personal details and preferences",
    title: "Profile Information",
    value: "profile",
  },
  {
    description: "Set up billing and payment methods",
    title: "Payment Details",
    value: "payment",
  },
  {
    description: "Review and finish your account setup",
    title: "Complete Setup",
    value: "complete",
  },
];

const verticalSteps = [
  {
    description: "Your order has been successfully placed",
    title: "Order Placed",
    value: "placed",
  },
  {
    description: "We're preparing your items for shipment",
    title: "Processing",
    value: "processing",
  },
  {
    description: "Your order is on its way to you",
    title: "Shipped",
    value: "shipped",
  },
  {
    description: "Order delivered to your address",
    title: "Delivered",
    value: "delivered",
  },
];

export function StepperSection() {
  return (
    <>
      <Variant title="Horizontal">
        <Stepper className="w-full max-w-md" defaultValue="account">
          <StepperList>
            {horizontalSteps.map((step) => (
              <StepperItem key={step.value} value={step.value}>
                <StepperTrigger>
                  <StepperIndicator />
                </StepperTrigger>
                <StepperSeparator />
              </StepperItem>
            ))}
          </StepperList>
          {horizontalSteps.map((step) => (
            <StepperContent
              className="flex flex-col items-center gap-3 rounded-md border bg-card p-4 text-card-foreground"
              key={step.value}
              value={step.value}
            >
              <div className="flex flex-col items-center gap-px text-center">
                <h3 className="font-semibold">{step.title}</h3>
                <p className="text-muted-foreground text-sm">
                  {step.description}
                </p>
              </div>
              <div className="flex gap-2">
                <StepperPrev />
                <StepperNext />
              </div>
            </StepperContent>
          ))}
        </Stepper>
      </Variant>

      <Variant title="Vertical with title + description">
        <Stepper defaultValue="shipped" orientation="vertical">
          <StepperList>
            {verticalSteps.map((step) => (
              <StepperItem key={step.value} value={step.value}>
                <StepperTrigger className="not-last:pb-6">
                  <StepperIndicator />
                  <div className="flex flex-col gap-1">
                    <StepperTitle>{step.title}</StepperTitle>
                    <StepperDescription>{step.description}</StepperDescription>
                  </div>
                </StepperTrigger>
                <StepperSeparator />
              </StepperItem>
            ))}
          </StepperList>
        </Stepper>
      </Variant>

      <Variant title="Disabled (focus ring on disabled trigger)">
        <Stepper className="w-full max-w-md" defaultValue="account" disabled>
          <StepperList>
            {horizontalSteps.slice(0, 3).map((step) => (
              <StepperItem key={step.value} value={step.value}>
                <StepperTrigger>
                  <StepperIndicator />
                </StepperTrigger>
                <StepperSeparator />
              </StepperItem>
            ))}
          </StepperList>
        </Stepper>
      </Variant>

      <Variant title="Invalid (aria-invalid trigger — focus ring color)">
        <Stepper className="w-full max-w-md" defaultValue="account">
          <StepperList>
            {horizontalSteps.slice(0, 3).map((step, i) => (
              <StepperItem key={step.value} value={step.value}>
                <StepperTrigger aria-invalid={i === 1 ? true : undefined}>
                  <StepperIndicator />
                </StepperTrigger>
                <StepperSeparator />
              </StepperItem>
            ))}
          </StepperList>
        </Stepper>
      </Variant>
    </>
  );
}
