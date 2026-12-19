"use client";

import { Spinner } from "@nuvui/react/spinner";
import {
  type ButtonHTMLAttributes,
  forwardRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { cx } from "../../utils/cx";
import { formatTime as defaultFormatTime } from "../../utils/format-time";
import { usePromptInput } from "./prompt-input";
import { recordedLength } from "./recorded";

export interface PromptInputVoiceError {
  /**
   * `"denied"`: the person, or the browser, didn't allow the microphone.
   * `"unavailable"`: there's no microphone, or another app has it.
   * `"transcribe"`: `transcribe` threw or was turned away.
   */
  reason: "denied" | "unavailable" | "transcribe";
  /** What the browser, or `transcribe`, threw. */
  error: unknown;
}

export interface PromptInputVoiceOwnProps {
  /**
   * Turns a recording into text. It's called with the recording as a
   * file, and what it returns is added to the field, to be read over and
   * sent. Without it, the recording waits in the box as a voice message,
   * in a `PromptInputAttachments`, and is sent as a file.
   */
  transcribe?: (
    audio: File,
    options: { signal: AbortSignal },
  ) => Promise<string>;
  /**
   * The longest a recording can be, in seconds. It stops by itself then.
   * @default 300
   */
  maxDuration?: number;
  /** Called when the microphone can't be used, or `transcribe` fails. */
  onError?: (error: PromptInputVoiceError) => void;
  /**
   * The button's name for a screen reader.
   * @default "Dictate" with `transcribe`, "Record a voice message" without
   */
  label?: string;
  /**
   * Its name while it records, and stops the recording.
   * @default "Stop recording"
   */
  stopLabel?: string;
  /**
   * The name of the button that throws a recording away.
   * @default "Discard recording"
   */
  discardLabel?: string;
  /**
   * Said to a screen reader when a recording starts.
   * @default "Recording"
   */
  recordingLabel?: string;
  /**
   * The button's name, and what's said, while `transcribe` works.
   * @default "Writing out what you said"
   */
  transcribingLabel?: string;
  /**
   * The name of a voice message, before the part that says what kind of
   * file it is.
   * @default "Voice message"
   */
  fileName?: string;
  /**
   * Writes how long it has been recording, from a number of seconds.
   * @default Minutes and seconds, such as "1:05"
   */
  formatTime?: (seconds: number) => string;
  /** In place of the microphone. */
  children?: ReactNode;
}

export interface PromptInputVoiceProps
  extends PromptInputVoiceOwnProps,
    Omit<
      ButtonHTMLAttributes<HTMLButtonElement>,
      keyof PromptInputVoiceOwnProps | "type"
    > {}

type Phase = "idle" | "starting" | "recording" | "transcribing";

// What a browser records in, best first. Safari records MP4 and nothing
// else.
const kinds = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"];

function supportedKind() {
  return kinds.find((kind) => MediaRecorder.isTypeSupported(kind));
}

function extensionOf(type: string) {
  if (type.startsWith("audio/mp4")) return "m4a";
  if (type.startsWith("audio/ogg")) return "ogg";
  if (type.startsWith("audio/wav")) return "wav";
  return "webm";
}

const canRecord = () =>
  typeof MediaRecorder === "function" &&
  typeof navigator !== "undefined" &&
  typeof navigator.mediaDevices?.getUserMedia === "function";

const subscribe = () => () => {};

// The browser's words for a microphone that wasn't allowed.
const refusals = new Set(["NotAllowedError", "SecurityError"]);

/**
 * A button that records from the microphone. With `transcribe`, what was
 * said is written into the field. Without it, the recording waits in the
 * box as a voice message. It isn't drawn where the browser can't record,
 * or on the server.
 */
export const PromptInputVoice = forwardRef<
  HTMLButtonElement,
  PromptInputVoiceProps
>(function PromptInputVoice(
  {
    transcribe,
    maxDuration = 300,
    onError,
    label = transcribe ? "Dictate" : "Record a voice message",
    stopLabel = "Stop recording",
    discardLabel = "Discard recording",
    recordingLabel = "Recording",
    transcribingLabel = "Writing out what you said",
    fileName = "Voice message",
    formatTime = defaultFormatTime,
    children,
    className,
    onClick,
    disabled: disabledProp,
    ...props
  },
  ref,
) {
  const context = usePromptInput("PromptInputVoice");
  const { addFiles, appendText, holdSubmit, takeFiles } = context;
  const disabled = disabledProp ?? context.disabled;
  const supported = useSyncExternalStore(subscribe, canRecord, () => false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [said, setSaid] = useState("");

  // Without transcribe the recording is a file, so the box takes files.
  const asFile = transcribe === undefined;
  useEffect(() => (asFile ? takeFiles() : undefined), [asFile, takeFiles]);

  // What's needed while a recording runs, kept out of renders.
  const session = useRef<{
    stream: MediaStream;
    recorder: MediaRecorder;
    timer: ReturnType<typeof setInterval>;
    started: number;
    keep: boolean;
    release: () => void;
  } | null>(null);
  const pending = useRef<AbortController | null>(null);
  const live = useRef({ transcribe, onError, fileName, maxDuration });
  live.current = { transcribe, onError, fileName, maxDuration };

  function end(keep: boolean) {
    const running = session.current;
    if (!running) return;
    running.keep = keep;
    clearInterval(running.timer);
    if (running.recorder.state !== "inactive") running.recorder.stop();
    else finish(running, []);
  }

  function finish(
    running: NonNullable<typeof session.current>,
    chunks: Blob[],
  ) {
    for (const track of running.stream.getTracks()) track.stop();
    session.current = null;
    const seconds = (performance.now() - running.started) / 1000;
    if (!running.keep) {
      running.release();
      setPhase("idle");
      setSaid("");
      return;
    }
    const type = running.recorder.mimeType || chunks[0]?.type || "audio/webm";
    const plain = type.split(";")[0] ?? type;
    const file = new File(
      chunks,
      `${live.current.fileName}.${extensionOf(plain)}`,
      { type: plain, lastModified: Date.now() },
    );
    recordedLength.set(file, seconds);

    const { transcribe: write, onError: failed } = live.current;
    if (!write) {
      running.release();
      setPhase("idle");
      setSaid("");
      addFiles([file]);
      return;
    }
    setPhase("transcribing");
    setSaid(transcribingLabel);
    const controller = new AbortController();
    pending.current = controller;
    write(file, { signal: controller.signal })
      .then(
        (text) => {
          if (!controller.signal.aborted) appendText(text);
        },
        (error: unknown) => {
          if (!controller.signal.aborted) {
            failed?.({ reason: "transcribe", error });
          }
        },
      )
      .finally(() => {
        if (controller.signal.aborted) return;
        pending.current = null;
        running.release();
        setPhase("idle");
        setSaid("");
      });
  }

  async function start() {
    setPhase("starting");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      setPhase("idle");
      const name = error instanceof DOMException ? error.name : "";
      live.current.onError?.({
        reason: refusals.has(name) ? "denied" : "unavailable",
        error,
      });
      return;
    }
    const kind = supportedKind();
    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(
        stream,
        kind ? { mimeType: kind } : undefined,
      );
      recorder.start();
    } catch (error) {
      // The microphone was given, and can't be recorded from: another app
      // took it, or its track had already ended.
      for (const track of stream.getTracks()) track.stop();
      setPhase("idle");
      live.current.onError?.({ reason: "unavailable", error });
      return;
    }
    const chunks: Blob[] = [];
    const started = performance.now();
    const running = {
      stream,
      recorder,
      started,
      keep: true,
      release: holdSubmit(),
      timer: setInterval(() => {
        const seconds = (performance.now() - started) / 1000;
        setElapsed(seconds);
        if (seconds >= live.current.maxDuration) end(true);
      }, 250),
    };
    session.current = running;
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onstop = () => finish(running, chunks);
    setElapsed(0);
    setPhase("recording");
    setSaid(recordingLabel);
  }

  // Leaving, or being disabled, throws away what's being recorded and
  // lets go of the microphone. Read through a ref, so these run when that
  // happens and not on every render.
  const ending = useRef(end);
  ending.current = end;
  useEffect(
    () => () => {
      ending.current(false);
      pending.current?.abort();
    },
    [],
  );
  useEffect(() => {
    if (disabled) ending.current(false);
  }, [disabled]);

  if (!supported) return null;

  const recording = phase === "recording";
  const transcribing = phase === "transcribing";

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    onClick?.(event);
    if (event.defaultPrevented || phase === "starting" || transcribing) return;
    if (recording) end(true);
    else void start();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape" && recording) {
      event.preventDefault();
      // Escape in a dialog closes it. Here it throws the recording away,
      // and goes no further.
      event.stopPropagation();
      end(false);
    }
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Escape from either button inside it
    <span
      className="nuv-prompt-input__voice-group"
      data-recording={recording ? "" : undefined}
      onKeyDown={handleKeyDown}
    >
      {recording ? (
        <>
          <button
            type="button"
            className="nuv-prompt-input__discard"
            aria-label={discardLabel}
            onClick={() => {
              end(false);
              context.textarea.current?.focus();
            }}
          >
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <path d="m4 4 8 8m0-8-8 8" />
            </svg>
          </button>
          <span className="nuv-prompt-input__recording" aria-hidden="true">
            <span className="nuv-prompt-input__recording-dot" />
            {formatTime(elapsed)}
          </span>
        </>
      ) : null}
      <button
        ref={ref}
        type="button"
        className={cx("nuv-prompt-input__voice", className)}
        aria-label={
          recording ? stopLabel : transcribing ? transcribingLabel : label
        }
        aria-disabled={phase === "starting" || transcribing ? true : undefined}
        aria-busy={transcribing || undefined}
        data-recording={recording ? "" : undefined}
        disabled={disabled}
        onClick={handleClick}
        {...props}
      >
        {transcribing ? (
          <Spinner size="sm" label="" />
        ) : recording ? (
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
            <rect
              x="4"
              y="4"
              width="8"
              height="8"
              rx="1.5"
              fill="currentColor"
            />
          </svg>
        ) : (
          (children ?? (
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="5.5" y="1.75" width="5" height="8" rx="2.5" />
              <path d="M3 7.5a5 5 0 0 0 10 0M8 12.5v2" />
            </svg>
          ))
        )}
      </button>
      <span className="nuv-prompt-input__status" role="status">
        {said}
      </span>
    </span>
  );
});
