"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

// The one that's playing. Starting another pauses it, as two voices at
// once can't be followed.
let playing: HTMLAudioElement | null = null;

export interface AttachmentPlayerProps {
  audio: string;
  name: string;
  /** The name as the attachment draws it: a link, or plain text. */
  title: ReactNode;
  duration: number | undefined;
  playLabel: (name: string) => string;
  pauseLabel: (name: string) => string;
  formatTime: (seconds: number) => string;
}

/**
 * A sound in an attachment: a button that plays and pauses it in place of
 * the icon, and under the name how far it has got and how long it is.
 */
export function AttachmentPlayer({
  audio,
  name,
  title,
  duration: given,
  playLabel,
  pauseLabel,
  formatTime,
}: AttachmentPlayerProps) {
  const element = useRef<HTMLAudioElement>(null);
  const [paused, setPaused] = useState(true);
  const [position, setPosition] = useState(0);
  const [found, setFound] = useState<number>();
  const length = given ?? found;

  useEffect(() => {
    const sound = element.current;
    if (!sound) return;
    // A recording from MediaRecorder in Chrome says it's endlessly long
    // until it has been read to the end. Asking for a moment far past the
    // end makes the browser find where it ends.
    let measuring = false;
    const measure = () => {
      if (Number.isFinite(sound.duration)) {
        setFound(sound.duration);
        if (measuring) {
          measuring = false;
          sound.currentTime = 0;
        }
      } else if (given === undefined && !measuring) {
        measuring = true;
        sound.currentTime = Number.MAX_SAFE_INTEGER;
      }
    };
    const moved = () => {
      if (!measuring) setPosition(sound.currentTime);
      measure();
    };
    const started = () => {
      if (playing && playing !== sound) playing.pause();
      playing = sound;
      setPaused(false);
    };
    const stopped = () => {
      if (playing === sound) playing = null;
      setPaused(true);
    };
    const ended = () => {
      stopped();
      sound.currentTime = 0;
      setPosition(0);
    };
    sound.addEventListener("loadedmetadata", measure);
    sound.addEventListener("durationchange", measure);
    sound.addEventListener("timeupdate", moved);
    sound.addEventListener("play", started);
    sound.addEventListener("pause", stopped);
    sound.addEventListener("ended", ended);
    return () => {
      sound.removeEventListener("loadedmetadata", measure);
      sound.removeEventListener("durationchange", measure);
      sound.removeEventListener("timeupdate", moved);
      sound.removeEventListener("play", started);
      sound.removeEventListener("pause", stopped);
      sound.removeEventListener("ended", ended);
      sound.pause();
      if (playing === sound) playing = null;
    };
  }, [given]);

  const share =
    length && length > 0 ? Math.min(1, Math.max(0, position / length)) : 0;
  const time =
    length === undefined
      ? formatTime(position)
      : position > 0 || !paused
        ? `${formatTime(position)} / ${formatTime(length)}`
        : formatTime(length);

  return (
    <>
      <span className="nuv-attachment__picture">
        <button
          type="button"
          className="nuv-attachment__play"
          aria-label={paused ? playLabel(name) : pauseLabel(name)}
          data-playing={paused ? undefined : ""}
          onClick={() => {
            const sound = element.current;
            if (!sound) return;
            if (sound.paused) void sound.play().catch(() => setPaused(true));
            else sound.pause();
          }}
        >
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
            {paused ? (
              <path
                d="M5 3.5v9a.75.75 0 0 0 1.13.65l7.5-4.5a.75.75 0 0 0 0-1.3l-7.5-4.5A.75.75 0 0 0 5 3.5Z"
                fill="currentColor"
              />
            ) : (
              <path
                d="M4.5 3h2.25v10H4.5zM9.25 3h2.25v10H9.25z"
                fill="currentColor"
              />
            )}
          </svg>
        </button>
      </span>
      <span className="nuv-attachment__text">
        {title}
        <span className="nuv-attachment__detail">
          <span className="nuv-attachment__progress" aria-hidden="true">
            <span
              className="nuv-attachment__progress-bar"
              style={{ inlineSize: `${share * 100}%` }}
            />
          </span>
          <span className="nuv-attachment__time">{time}</span>
        </span>
      </span>
      {/* biome-ignore lint/a11y/useMediaCaption: a voice message has no captions to give, and its words are the message */}
      <audio ref={element} src={audio} preload="metadata" hidden />
    </>
  );
}
