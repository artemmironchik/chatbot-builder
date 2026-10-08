"use client";
import { useState } from "react";

import { ChatPanel } from "~/components/chat/chat-panel";

import { Button } from "~/ui/button";
export function DemoChatClient({
  bot,
}: {
  bot: { id: string; name: string; greeting: string; theme_color: string };
}) {
  const [suggestion, setSuggestion] = useState("");
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {["What is the return window?", "How long does shipping take?"].map(
          (question) => (
            <Button
              key={question}
              onClick={() => setSuggestion(question)}
              size="sm"
              variant="outline"
            >
              {question}
            </Button>
          )
        )}
      </div>
      <div className="h-140">
        <ChatPanel
          color={bot.theme_color}
          endpoint={`/api/widget/${bot.id}/chat`}
          greeting="Hi! Ask me about returns, shipping, or refunds."
          name="Askumo assistant"
          suggestedQuestion={suggestion}
        />
      </div>
    </div>
  );
}
