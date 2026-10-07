"use client";

import { FileTextIcon, ImageIcon, SparklesIcon, XIcon } from "lucide-react";

import { Variant } from "~/app/showcase/_components/section";

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from "~/ui/attachment";
import { Bubble, BubbleContent, BubbleReactions } from "~/ui/bubble";
import { Marker, MarkerContent, MarkerIcon } from "~/ui/marker";
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
} from "~/ui/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "~/ui/message-scroller";
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "~/ui/questionnaire";

const CONVERSATION = [
  { align: "start", text: "Can you summarise the Q3 numbers?" },
  {
    align: "end",
    text: "Revenue landed at $45,231 — up 20.1% on Q2. Churn held flat at 1.8%.",
  },
  { align: "start", text: "What drove the lift?" },
  {
    align: "end",
    text: "Mostly expansion revenue from existing accounts, not new logos.",
  },
  { align: "start", text: "Any risk to flag before the board call?" },
  {
    align: "end",
    text: "One: the top 3 accounts now make up 41% of ARR. Concentration is climbing.",
  },
] as const;

const QUESTIONNAIRE_ITEMS = [
  {
    choices: [{ value: "daily" }, { value: "weekly" }],
    name: "cadence",
    required: true,
  },
  {
    choices: [{ value: "email" }, { value: "slack" }],
    name: "channel",
    required: true,
  },
] as const;

export function AiChatSection() {
  return (
    <>
      <Variant title="Conversation">
        <MessageScrollerProvider>
          <MessageScroller className="h-80 rounded-lg border">
            <MessageScrollerViewport className="p-4">
              <MessageScrollerContent>
                <MessageScrollerItem>
                  <Marker variant="separator">
                    <MarkerContent>Today</MarkerContent>
                  </Marker>
                </MessageScrollerItem>

                {CONVERSATION.map((entry) => (
                  <MessageScrollerItem key={entry.text}>
                    <MessageGroup>
                      <Message align={entry.align}>
                        {entry.align === "end" ? (
                          <MessageAvatar className="size-8">
                            <SparklesIcon className="size-4" />
                          </MessageAvatar>
                        ) : null}
                        <MessageContent>
                          <Bubble
                            align={entry.align}
                            variant={
                              entry.align === "end" ? "muted" : "default"
                            }
                          >
                            <BubbleContent>{entry.text}</BubbleContent>
                          </Bubble>
                        </MessageContent>
                      </Message>
                    </MessageGroup>
                  </MessageScrollerItem>
                ))}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton direction="end" />
          </MessageScroller>
        </MessageScrollerProvider>
      </Variant>

      <Variant title="Bubble variants">
        <div className="flex flex-col gap-3">
          <Bubble variant="default">
            <BubbleContent>Default — the primary fill.</BubbleContent>
          </Bubble>
          <Bubble variant="secondary">
            <BubbleContent>Secondary surface.</BubbleContent>
          </Bubble>
          <Bubble variant="tinted">
            <BubbleContent>
              Tinted — derived from the primary hue.
            </BubbleContent>
          </Bubble>
          <Bubble variant="outline">
            <BubbleContent>Outline — border only.</BubbleContent>
          </Bubble>
          <Bubble variant="destructive">
            <BubbleContent>Destructive — for failed sends.</BubbleContent>
          </Bubble>
          <Bubble align="end" variant="muted">
            <BubbleContent>Muted, aligned to the end.</BubbleContent>
            <BubbleReactions>👍 3</BubbleReactions>
          </Bubble>
          <Bubble variant="secondary">
            <BubbleContent>
              Multiple reactions, aligned to the start.
            </BubbleContent>
            <BubbleReactions align="start">👍 🔥 🎉 +2</BubbleReactions>
          </Bubble>
        </div>
      </Variant>

      <Variant title="Message with header, footer and reactions">
        <MessageGroup>
          <Message align="start">
            <MessageAvatar className="size-8">
              <SparklesIcon className="size-4" />
            </MessageAvatar>
            <MessageContent>
              <Bubble variant="muted">
                <BubbleContent>
                  Concentration risk is the one I would surface first.
                </BubbleContent>
                <BubbleReactions align="start">🎯</BubbleReactions>
              </Bubble>
              <MessageFooter>Assistant · 2 min ago</MessageFooter>
            </MessageContent>
          </Message>
        </MessageGroup>
      </Variant>

      <Variant title="Markers">
        <div className="flex flex-col gap-4">
          <Marker variant="separator">
            <MarkerContent>Yesterday</MarkerContent>
          </Marker>
          <Marker variant="default">
            <MarkerIcon>
              <SparklesIcon />
            </MarkerIcon>
            <MarkerContent>Model switched to Opus</MarkerContent>
          </Marker>
          <Marker variant="border">
            <MarkerContent>Context window trimmed</MarkerContent>
          </Marker>
        </div>
      </Variant>

      <Variant title="Attachments">
        <AttachmentGroup>
          <Attachment>
            <AttachmentMedia>
              <FileTextIcon />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>q3-board-deck.pdf</AttachmentTitle>
              <AttachmentDescription>2.4 MB</AttachmentDescription>
            </AttachmentContent>
            <AttachmentActions>
              <AttachmentAction aria-label="Remove attachment">
                <XIcon />
              </AttachmentAction>
            </AttachmentActions>
          </Attachment>

          <Attachment state="uploading">
            <AttachmentMedia>
              <ImageIcon />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>revenue-chart.png</AttachmentTitle>
              <AttachmentDescription>Uploading…</AttachmentDescription>
            </AttachmentContent>
          </Attachment>

          <Attachment size="sm" state="error">
            <AttachmentMedia>
              <FileTextIcon />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>churn-export.csv</AttachmentTitle>
              <AttachmentDescription>Upload failed</AttachmentDescription>
            </AttachmentContent>
          </Attachment>
        </AttachmentGroup>
      </Variant>

      <Variant title="Questionnaire">
        <Questionnaire items={QUESTIONNAIRE_ITEMS} shortcuts="letters">
          <QuestionnaireProgress />

          <QuestionnaireItem name="cadence" required>
            <QuestionnaireTitle>
              How often do you want the digest?
            </QuestionnaireTitle>
            <QuestionnaireDescription>
              You can change this later in settings.
            </QuestionnaireDescription>
            <QuestionnaireChoices>
              <QuestionnaireChoice value="daily">
                Daily
                <QuestionnaireChoiceDescription>
                  One summary every weekday morning.
                </QuestionnaireChoiceDescription>
              </QuestionnaireChoice>
              <QuestionnaireChoice value="weekly">
                Weekly
                <QuestionnaireChoiceDescription>
                  A single Monday roll-up.
                </QuestionnaireChoiceDescription>
              </QuestionnaireChoice>
            </QuestionnaireChoices>
          </QuestionnaireItem>

          <QuestionnaireItem name="channel" required>
            <QuestionnaireTitle>Where should it land?</QuestionnaireTitle>
            <QuestionnaireChoices>
              <QuestionnaireChoice value="email">Email</QuestionnaireChoice>
              <QuestionnaireChoice value="slack">Slack</QuestionnaireChoice>
            </QuestionnaireChoices>
          </QuestionnaireItem>

          <QuestionnaireActions>
            <QuestionnairePrevious />
            <QuestionnaireSkip />
            <QuestionnaireNext />
            <QuestionnaireSubmit />
          </QuestionnaireActions>
        </Questionnaire>
      </Variant>
    </>
  );
}
