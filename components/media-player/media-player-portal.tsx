"use client";

import * as ReactDOM from "react-dom";

import { useMediaPlayerContext } from "./context";
import type { MediaPlayerPortalProps } from "./types";

export function MediaPlayerPortal(props: MediaPlayerPortalProps) {
  const { container: containerProp, children } = props;

  const context = useMediaPlayerContext("MediaPlayerPortal");
  const container = containerProp ?? context.portalContainer;

  if (!container) return null;

  return ReactDOM.createPortal(children, container);
}
