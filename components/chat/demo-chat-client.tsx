"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { ChatPanel } from "~/components/chat/chat-panel";
import { useSignedIn } from "~/components/providers/auth-provider";

import { Button } from "~/ui/button";

export function DemoChatClient({
  bot,
}: {
  bot: { id: string; name: string; greeting: string; theme_color: string };
}) {
  const [suggestion, setSuggestion] = useState("");
  const [limitReached, setLimitReached] = useState(false);
  const attempts = useRef(0);
  const signedIn = useSignedIn();

  useEffect(() => {
    try {
      attempts.current = Math.max(
        0,
        Number(sessionStorage.getItem("askumo-demo-attempts")) || 0
      );
    } catch {
      // The preview still works when browser storage is unavailable.
    }
  }, []);

  function beforeSend() {
    if (signedIn) return true;

    if (attempts.current >= 2) {
      setLimitReached(true);
      return false;
    }

    attempts.current += 1;

    try {
      sessionStorage.setItem("askumo-demo-attempts", String(attempts.current));
    } catch {
      // Keep the current conversation limit even without browser storage.
    }

    return true;
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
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
      <div className="min-h-0 flex-1">
        <ChatPanel
          beforeSend={beforeSend}
          color={bot.theme_color}
          composerNotice={
            limitReached && !signedIn ? (
              <div
                className="flex flex-col gap-3 rounded-xl border bg-muted p-4"
                role="status"
              >
                <p className="font-medium text-sm">
                  Keep the conversation going
                </p>
                <p className="text-muted-foreground text-sm">
                  Create a free account to ask more questions and build an
                  assistant from your own files.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    render={<Link href="/sign-up" target="_top" />}
                    size="sm"
                  >
                    Create free account
                  </Button>
                  <Button
                    render={<Link href="/sign-in" target="_top" />}
                    size="sm"
                    variant="outline"
                  >
                    Sign in
                  </Button>
                </div>
              </div>
            ) : null
          }
          endpoint={`/api/widget/${bot.id}/chat`}
          greeting="Hi! Ask me about returns, shipping, or refunds."
          name="Askumo assistant"
          suggestedQuestion={suggestion}
        />
      </div>
    </div>
  );
}
