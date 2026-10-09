"use client";
import { LoaderCircleIcon, MicIcon, SquareIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { refreshWorkspace } from "~/app/dashboard/workspace-actions";

import { Button } from "~/ui/button";

import { tryCatch } from "~/utils/try-catch";
export function VoiceInput({
  endpoint,
  disabled,
  onText,
  onError,
  onBusy,
}: {
  endpoint: string;
  disabled: boolean;
  onText: (text: string) => void;
  onError: (text: string) => void;
  onBusy: (busy: boolean) => void;
}) {
  const mounted = useRef(true);
  const [requesting, setRequesting] = useState(false);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abort = useRef<AbortController | null>(null);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      abort.current?.abort();
      if (timer.current) clearTimeout(timer.current);
      if (recorder.current) {
        recorder.current.onstop = null;
        if (recorder.current.state !== "inactive") recorder.current.stop();
      }
      for (const track of stream.current?.getTracks() ?? []) track.stop();
    };
  }, []);
  async function transcribe(blob: Blob) {
    setRecording(false);
    setTranscribing(true);
    const controller = new AbortController();
    abort.current = controller;
    const result = await tryCatch(
      (async () => {
        if (!blob.size || blob.size > 1_000_000)
          throw new Error("Record a shorter voice message.");
        const form = new FormData();
        form.set("audio", blob, "voice.webm");
        const response = await fetch(`${endpoint}/voice`, {
          method: "POST",
          headers: { "x-askumo-request": "1" },
          body: form,
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok)
          throw new Error(
            data.error || "Unable to transcribe. Please try again."
          );
        return data.text as string;
      })()
    );
    if (controller.signal.aborted) return;
    if (endpoint.startsWith("/api/bots/")) await tryCatch(refreshWorkspace());
    setTranscribing(false);
    onBusy(false);
    if (result.error) onError(result.error.message);
    else onText(result.data);
  }
  async function start() {
    onError("");
    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      onError("Voice input needs a supported browser and a secure connection.");
      return;
    }
    setRequesting(true);
    onBusy(true);
    const result = await tryCatch(
      navigator.mediaDevices.getUserMedia({ audio: true })
    );
    if (!mounted.current) {
      if (result.data)
        for (const track of result.data.getTracks()) track.stop();
      return;
    }
    setRequesting(false);
    if (result.error) {
      onBusy(false);
      onError("Microphone access is needed to record a voice message.");
      return;
    }
    stream.current = result.data;
    const mime = [
      "audio/webm;codecs=opus",
      "audio/mp4",
      "audio/ogg;codecs=opus",
    ].find((type) => MediaRecorder.isTypeSupported(type));
    const prepared = await tryCatch(
      Promise.resolve().then(
        () =>
          new MediaRecorder(result.data, mime ? { mimeType: mime } : undefined)
      )
    );
    if (prepared.error) {
      for (const track of result.data.getTracks()) track.stop();
      onBusy(false);
      onError("This browser couldn’t start voice recording.");
      return;
    }
    const media = prepared.data;
    recorder.current = media;
    const chunks: Blob[] = [];
    media.ondataavailable = (event) => {
      if (event.data.size) chunks.push(event.data);
    };
    media.onstop = () => {
      if (timer.current) clearTimeout(timer.current);
      for (const track of stream.current?.getTracks() ?? []) track.stop();
      transcribe(new Blob(chunks, { type: media.mimeType }));
    };
    const started = await tryCatch(Promise.resolve().then(() => media.start()));
    if (started.error) {
      media.onstop = null;
      for (const track of result.data.getTracks()) track.stop();
      onBusy(false);
      onError("This browser couldn’t start voice recording.");
      return;
    }
    setRecording(true);
    onBusy(true);
    timer.current = setTimeout(() => {
      if (media.state !== "inactive") media.stop();
    }, 30_000);
  }
  return (
    <Button
      aria-label={
        recording
          ? "Stop recording"
          : transcribing
            ? "Transcribing voice message"
            : "Record voice message"
      }
      className="rounded-full"
      disabled={requesting || transcribing || (!recording && disabled)}
      onClick={() => {
        if (recording) recorder.current?.stop();
        else start();
      }}
      type="button"
      variant={recording ? "secondary" : "ghost"}
    >
      {transcribing ? (
        <LoaderCircleIcon className="animate-spin" />
      ) : recording ? (
        <SquareIcon className="animate-pulse" />
      ) : (
        <MicIcon />
      )}
    </Button>
  );
}
