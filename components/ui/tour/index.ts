// Intentional barrel — exempt from the no-reexport rule in CLAUDE.md.
// Tour is a 14-piece compound component family (Tour + Step + Spotlight +
// Portal + Arrow + Header/Title/Description + Close/Prev/Next/Skip +
// StepCounter + Footer) designed to be consumed as a unit. Direct-import
// boilerplate would dominate every consumer file.

export type { TourProps } from "./tour";
export {
  Tour,
  TourArrow,
  TourClose,
  TourDescription,
  TourFooter,
  TourHeader,
  TourNext,
  TourPortal,
  TourPrev,
  TourSkip,
  TourSpotlight,
  TourSpotlightRing,
  TourStep,
  TourStepCounter,
  TourTitle,
} from "./tour";
