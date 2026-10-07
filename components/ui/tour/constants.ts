import type { Side } from "~/ui/lib/ui-types";

export const ROOT_NAME = "Tour";
export const PORTAL_NAME = "TourPortal";
export const STEP_NAME = "TourStep";
export const ARROW_NAME = "TourArrow";
export const CLOSE_NAME = "TourClose";
export const PREV_NAME = "TourPrev";
export const NEXT_NAME = "TourNext";
export const SKIP_NAME = "TourSkip";
export const FOOTER_NAME = "TourFooter";

export const POINTER_DOWN_OUTSIDE = "tour.pointerDownOutside";
export const INTERACT_OUTSIDE = "tour.interactOutside";
export const OPEN_AUTO_FOCUS = "tour.openAutoFocus";
export const CLOSE_AUTO_FOCUS = "tour.closeAutoFocus";
export const EVENT_OPTIONS = { bubbles: false, cancelable: true };

export const DEFAULT_ALIGN_OFFSET = 0;
export const DEFAULT_SIDE_OFFSET = 16;
export const DEFAULT_SPOTLIGHT_PADDING = 4;

export const OPPOSITE_SIDE: Record<Side, Side> = {
  bottom: "top",
  left: "right",
  right: "left",
  top: "bottom",
};
