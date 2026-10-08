import { Card } from "~/ui/card";

import { env } from "~/env";

export function LandingProductDemo() {
  const source = env.DEMO_VIDEO_URL;

  if (!source) return null;

  const loomId = source.match(
    /^https:\/\/(?:www\.)?loom\.com\/share\/([a-zA-Z0-9-]+)/
  )?.[1];

  return (
    <Card className="w-full overflow-hidden p-0">
      {loomId ? (
        <iframe
          allow="autoplay; fullscreen"
          allowFullScreen
          className="aspect-video w-full border-0"
          loading="lazy"
          src={`https://www.loom.com/embed/${loomId}`}
          title="Watch Askumo in action"
        />
      ) : (
        <video
          className="aspect-video w-full"
          controls
          muted
          playsInline
          preload="metadata"
          src={source}
        >
          Your browser does not support video playback.
        </video>
      )}
    </Card>
  );
}
