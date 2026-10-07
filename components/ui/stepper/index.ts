// Intentional barrel — exempt from the no-reexport rule in CLAUDE.md.
// Stepper is a 12-piece compound component family (root + list + item +
// trigger + indicator + separator + title + description + content + prev +
// next + useStepper hook) designed to be consumed as a unit. Direct-import
// boilerplate would dominate every consumer file.

export type { StepperProps } from "./stepper";
export {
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
  useStepper,
} from "./stepper";
