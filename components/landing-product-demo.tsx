import { Card } from "~/ui/card";

import { env } from "~/env";

export function LandingProductDemo() {
  const source = env.DEMO_VIDEO_URL ?? "/videos/demo.mp4";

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
          autoPlay
          className="aspect-video w-full"
          loop
          muted
          playsInline
          preload="metadata"
          src={source}
          title="Askumo widget demo"
        >
          Your browser does not support video playback.
        </video>
      )}
    </Card>
  );
}
