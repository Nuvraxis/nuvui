"use client";

import { Attachment, Attachments } from "@nuvui/chat";
import { useEffect, useState } from "react";

// Four seconds of two soft notes, made here so the example needs no file.
function voiceMessage() {
  const rate = 8000;
  const seconds = 4;
  const samples = rate * seconds;
  const buffer = new ArrayBuffer(44 + samples * 2);
  const view = new DataView(buffer);
  const text = (at: number, value: string) => {
    for (let i = 0; i < value.length; i += 1) {
      view.setUint8(at + i, value.charCodeAt(i));
    }
  };
  text(0, "RIFF");
  view.setUint32(4, 36 + samples * 2, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, samples * 2, true);
  for (let i = 0; i < samples; i += 1) {
    const time = i / rate;
    const pitch = time % 1 < 0.5 ? 330 : 440;
    const fade = Math.min(1, (time % 0.5) * 20, (0.5 - (time % 0.5)) * 20);
    const value = Math.sin(2 * Math.PI * pitch * time) * 0.15 * fade;
    view.setInt16(44 + i * 2, value * 0x7fff, true);
  }
  return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
}

export default function Example() {
  const [audio, setAudio] = useState<string>();
  useEffect(() => {
    const made = voiceMessage();
    setAudio(made);
    return () => URL.revokeObjectURL(made);
  }, []);

  return (
    <Attachments aria-label="Files with this message">
      {audio ? (
        <Attachment name="Voice message.wav" audio={audio} duration={4} />
      ) : null}
      <Attachment name="delivery-note.pdf" detail="PDF" size={182_000} />
    </Attachments>
  );
}
