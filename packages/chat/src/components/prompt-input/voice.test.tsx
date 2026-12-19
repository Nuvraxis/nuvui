import "@nuvui/react/styles.css";
import "../../styles/index.scss";
import { axe } from "@nuvui/tooling/test/axe";
import { emulateMedia, setViewport } from "@nuvui/tooling/test/media";
import { renderThemed, themes } from "@nuvui/tooling/test/themed";
import { type ComponentProps, createRef } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import {
  PromptInput,
  PromptInputAttachments,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
  PromptInputVoice,
} from ".";

// A microphone made of a tone, so nothing asks for a real one. Each call
// gives a stream of its own, as a real microphone does.
let audio: AudioContext;
let streams: MediaStream[] = [];

function fakeMicrophone() {
  return vi
    .spyOn(navigator.mediaDevices, "getUserMedia")
    .mockImplementation(async () => {
      const tone = audio.createOscillator();
      const out = audio.createMediaStreamDestination();
      tone.connect(out);
      tone.start();
      streams.push(out.stream);
      return out.stream;
    });
}

beforeEach(() => {
  audio = new AudioContext();
  streams = [];
});

afterEach(async () => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  await audio.close();
  await emulateMedia({ reducedMotion: null, forcedColors: null });
});

const live = () =>
  streams.every((stream) =>
    stream.getTracks().every((track) => track.readyState === "ended"),
  )
    ? "ended"
    : "live";

type BoxProps = ComponentProps<typeof PromptInput> & {
  voice?: ComponentProps<typeof PromptInputVoice>;
};

function Box({ voice, ...props }: BoxProps) {
  return (
    <PromptInput data-testid="box" style={{ width: 360 }} {...props}>
      <PromptInputAttachments />
      <PromptInputTextarea aria-label="Message" />
      <PromptInputToolbar>
        <PromptInputTools>
          <PromptInputVoice {...voice} />
        </PromptInputTools>
        <PromptInputSubmit />
      </PromptInputToolbar>
    </PromptInput>
  );
}

const field = () =>
  page
    .getByRole("textbox", { name: "Message" })
    .element() as HTMLTextAreaElement;
const button = (name: string | RegExp) =>
  page.getByRole("button", { name, exact: true });
const one = (selector: string) =>
  document.querySelector(selector) as HTMLElement;
const send = () => button("Send").element() as HTMLButtonElement;
const status = () =>
  one(".nuv-prompt-input__voice-group [role='status']").textContent;
const rect = (element: Element) => element.getBoundingClientRect();
const style = (element: Element) => getComputedStyle(element);

async function record(name = "Record a voice message") {
  await button(name).click();
  await expect.element(button("Stop recording")).toBeInTheDocument();
}

describe("where it can't record", () => {
  test("it isn't drawn, and the box works without it", async () => {
    vi.stubGlobal("MediaRecorder", undefined);
    await render(<Box />);

    expect(one(".nuv-prompt-input__voice")).toBeNull();
    expect(page.getByRole("textbox", { name: "Message" }).element()).toBe(
      field(),
    );
  });
});

describe("recording", () => {
  test("a press asks for the microphone and records, with a button that stops it and one that throws it away", async () => {
    const asked = fakeMicrophone();
    await render(<Box />);
    const microphone = button("Record a voice message").element();

    expect(microphone.getAttribute("type")).toBe("button");
    expect(microphone.className).toBe("nuv-prompt-input__voice");
    await record();

    expect(asked).toHaveBeenCalledWith({ audio: true });
    // The same button, so focus stays on it.
    expect(button("Stop recording").element()).toBe(microphone);
    expect(microphone.hasAttribute("data-recording")).toBe(true);
    expect(button("Discard recording").element()).toBeTruthy();
    expect(status()).toBe("Recording");
    expect(one(".nuv-prompt-input__recording").textContent).toBe("0:00");
    expect(
      one(".nuv-prompt-input__recording").getAttribute("aria-hidden"),
    ).toBe("true");
  });

  test("it counts the seconds", async () => {
    fakeMicrophone();
    await render(<Box />);
    await record();

    await expect
      .poll(() => one(".nuv-prompt-input__recording").textContent, {
        timeout: 3000,
      })
      .toBe("0:01");
  });

  test("nothing can be sent while it records", async () => {
    fakeMicrophone();
    await render(<Box defaultValue="Hello" />);

    expect(send().getAttribute("aria-disabled")).toBeNull();
    await record();
    expect(send().getAttribute("aria-disabled")).toBe("true");
    field().focus();
    await userEvent.keyboard("{Enter}");
    expect(field().value).toBe("Hello");
  });

  test("stopping waits the recording in the box as a voice message, lets go of the microphone and can be sent", async () => {
    fakeMicrophone();
    const onSubmit = vi.fn();
    await render(<Box onSubmit={onSubmit} />);
    await record();
    await button("Stop recording").click();

    await expect.element(button("Play Voice message.webm")).toBeInTheDocument();
    expect(button("Record a voice message").element()).toBeTruthy();
    expect(live()).toBe("ended");
    expect(send().getAttribute("aria-disabled")).toBeNull();

    await send().click();
    const [, { files }] = onSubmit.mock.calls[0] as [string, { files: File[] }];
    expect(files).toHaveLength(1);
    expect(files[0]?.name).toBe("Voice message.webm");
    expect(files[0]?.type).toBe("audio/webm");
  });

  test("a voice message goes through the box's checks", async () => {
    fakeMicrophone();
    const onFilesReject = vi.fn();
    await render(<Box accept="image/*" onFilesReject={onFilesReject} />);
    await record();
    await button("Stop recording").click();

    await expect.poll(() => onFilesReject.mock.calls.length).toBe(1);
    expect(onFilesReject.mock.calls[0]?.[0][0].reason).toBe("type");
    expect(page.getByRole("list").elements()).toHaveLength(0);
  });

  test("throwing it away keeps nothing, lets go of the microphone, and puts focus in the field", async () => {
    fakeMicrophone();
    const transcribe = vi.fn();
    await render(<Box voice={{ transcribe }} />);
    await record("Dictate");
    await button("Discard recording").click();

    await expect.element(button("Dictate")).toBeInTheDocument();
    expect(transcribe).not.toHaveBeenCalled();
    expect(live()).toBe("ended");
    expect(document.activeElement).toBe(field());
    expect(status()).toBe("");
  });

  test("Escape throws it away too, and goes no further", async () => {
    fakeMicrophone();
    const outside = vi.fn();
    await render(
      // biome-ignore lint/a11y/noStaticElementInteractions: listens for the key going past
      <div onKeyDown={(event) => event.key === "Escape" && outside()}>
        <Box />
      </div>,
    );
    await record();
    button("Stop recording").element().focus();
    await userEvent.keyboard("{Escape}");

    await expect.element(button("Record a voice message")).toBeInTheDocument();
    expect(page.getByRole("list").elements()).toHaveLength(0);
    expect(outside).not.toHaveBeenCalled();
  });

  test("it stops by itself after maxDuration", async () => {
    fakeMicrophone();
    await render(<Box voice={{ maxDuration: 1 }} />);
    await record();

    await expect
      .element(button("Play Voice message.webm"), { timeout: 3000 })
      .toBeInTheDocument();
  });

  test("leaving while it records lets go of the microphone", async () => {
    fakeMicrophone();
    const { unmount } = await render(<Box />);
    await record();
    unmount();

    await expect.poll(live).toBe("ended");
  });

  test("a disabled box throws the recording away, and its button is disabled", async () => {
    fakeMicrophone();
    const { rerender } = await render(<Box />);
    await record();
    await rerender(<Box disabled />);

    await expect.poll(live).toBe("ended");
    expect(
      (button("Record a voice message").element() as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });
});

describe("when the microphone can't be used", () => {
  test.each([
    ["NotAllowedError", "denied"],
    ["SecurityError", "denied"],
    ["NotFoundError", "unavailable"],
    ["NotReadableError", "unavailable"],
  ])("%s is %s, and the box is as it was", async (name, reason) => {
    const error = new DOMException("No", name);
    vi.spyOn(navigator.mediaDevices, "getUserMedia").mockRejectedValue(error);
    const onError = vi.fn();
    await render(<Box voice={{ onError }} />);
    await button("Record a voice message").click();

    await expect.poll(() => onError.mock.calls.length).toBe(1);
    expect(onError).toHaveBeenCalledWith({ reason, error });
    expect(button("Record a voice message").element()).toBeTruthy();
    expect(send().getAttribute("aria-disabled")).toBe("true");
    expect(status()).toBe("");
  });

  test("a recorder that won't start is unavailable, and lets go of the microphone", async () => {
    fakeMicrophone();
    vi.spyOn(MediaRecorder.prototype, "start").mockImplementation(() => {
      throw new DOMException("No", "NotSupportedError");
    });
    const onError = vi.fn();
    await render(<Box defaultValue="Hello" voice={{ onError }} />);
    await button("Record a voice message").click();

    await expect.poll(() => onError.mock.calls.length).toBe(1);
    expect(onError.mock.calls[0]?.[0].reason).toBe("unavailable");
    expect(live()).toBe("ended");
    expect(send().getAttribute("aria-disabled")).toBeNull();
  });
});

describe("writing out what was said", () => {
  test("transcribe is handed the recording, and its words go after the text with a space, with focus in the field", async () => {
    fakeMicrophone();
    let answer: (text: string) => void = () => {};
    const transcribe = vi.fn(
      () =>
        new Promise<string>((resolve) => {
          answer = resolve;
        }),
    );
    await render(<Box defaultValue="Hello," voice={{ transcribe }} />);
    await record("Dictate");
    await button("Stop recording").click();

    await expect
      .element(button("Writing out what you said"))
      .toBeInTheDocument();
    const microphone = button("Writing out what you said").element();
    expect(microphone.getAttribute("aria-busy")).toBe("true");
    expect(microphone.getAttribute("aria-disabled")).toBe("true");
    expect(status()).toBe("Writing out what you said");
    expect(send().getAttribute("aria-disabled")).toBe("true");
    const [audioFile, options] = transcribe.mock.calls[0] as unknown as [
      File,
      { signal: AbortSignal },
    ];
    expect(audioFile).toBeInstanceOf(File);
    expect(audioFile.type).toBe("audio/webm");
    expect(options.signal).toBeInstanceOf(AbortSignal);

    answer("  where are my orders?  ");
    await expect.poll(() => field().value).toBe("Hello, where are my orders?");
    expect(document.activeElement).toBe(field());
    expect(button("Dictate").element()).toBeTruthy();
    expect(send().getAttribute("aria-disabled")).toBeNull();
    // Nothing waits as a file.
    expect(page.getByRole("list").elements()).toHaveLength(0);
  });

  test("an empty field takes the words with no space before them", async () => {
    fakeMicrophone();
    await render(
      <Box voice={{ transcribe: async () => "Show me the returns" }} />,
    );
    await record("Dictate");
    await button("Stop recording").click();

    await expect.poll(() => field().value).toBe("Show me the returns");
  });

  test("a press while it works does nothing", async () => {
    fakeMicrophone();
    const transcribe = vi.fn(() => new Promise<string>(() => {}));
    const asked = vi.mocked(navigator.mediaDevices.getUserMedia);
    await render(<Box voice={{ transcribe }} />);
    await record("Dictate");
    await button("Stop recording").click();
    // Marked as disabled, which Playwright waits on before a click. A
    // press reaches it all the same, and has to do nothing.
    await button("Writing out what you said").click({ force: true });

    expect(asked).toHaveBeenCalledTimes(1);
    expect(transcribe).toHaveBeenCalledTimes(1);
  });

  test("when it throws you're told, and the text is as it was", async () => {
    fakeMicrophone();
    const error = new Error("Service down");
    const onError = vi.fn();
    await render(
      <Box
        defaultValue="Hello"
        voice={{ transcribe: () => Promise.reject(error), onError }}
      />,
    );
    await record("Dictate");
    await button("Stop recording").click();

    await expect.poll(() => onError.mock.calls.length).toBe(1);
    expect(onError).toHaveBeenCalledWith({ reason: "transcribe", error });
    expect(field().value).toBe("Hello");
    await expect.element(button("Dictate")).toBeInTheDocument();
  });

  test("leaving while it works aborts the signal, and its words go nowhere", async () => {
    fakeMicrophone();
    let signal: AbortSignal | undefined;
    const onError = vi.fn();
    const { unmount } = await render(
      <Box
        voice={{
          onError,
          transcribe: (_, options) => {
            signal = options.signal;
            return new Promise(() => {});
          },
        }}
      />,
    );
    await record("Dictate");
    await button("Stop recording").click();
    await expect.poll(() => signal).toBeDefined();
    unmount();

    expect(signal?.aborted).toBe(true);
    expect(onError).not.toHaveBeenCalled();
  });
});

describe("its words", () => {
  test("every name and what's said are yours, and so is the time", async () => {
    fakeMicrophone();
    await render(
      <Box
        voice={{
          transcribe: () => new Promise(() => {}),
          label: "Diktieren",
          stopLabel: "Aufnahme beenden",
          discardLabel: "Aufnahme verwerfen",
          recordingLabel: "Aufnahme läuft",
          transcribingLabel: "Wird geschrieben",
          formatTime: (seconds) => `${Math.floor(seconds)} s`,
        }}
      />,
    );
    await button("Diktieren").click();
    await expect.element(button("Aufnahme beenden")).toBeInTheDocument();

    expect(button("Aufnahme verwerfen").element()).toBeTruthy();
    expect(status()).toBe("Aufnahme läuft");
    expect(one(".nuv-prompt-input__recording").textContent).toBe("0 s");
    await button("Aufnahme beenden").click();
    await expect.element(button("Wird geschrieben")).toBeInTheDocument();
    expect(status()).toBe("Wird geschrieben");
  });

  test("a voice message's name is yours", async () => {
    fakeMicrophone();
    await render(<Box voice={{ fileName: "Sprachnachricht" }} />);
    await record();
    await button("Stop recording").click();

    await expect
      .element(button("Play Sprachnachricht.webm"))
      .toBeInTheDocument();
  });

  test("it takes a ref, a class and other attributes, and your icon", async () => {
    fakeMicrophone();
    const ref = createRef<HTMLButtonElement>();
    await render(
      <Box
        voice={{
          ref,
          className: "mine",
          title: "Speak",
          children: <span data-testid="icon" />,
        }}
      />,
    );

    expect(ref.current).toBe(button("Record a voice message").element());
    expect(ref.current?.className).toBe("nuv-prompt-input__voice mine");
    expect(ref.current?.title).toBe("Speak");
    expect(page.getByTestId("icon").element()).toBeTruthy();
  });
});

describe("styles and accessibility", () => {
  test("with a mouse its buttons are 36px and round, and show a ring from the keyboard", async () => {
    fakeMicrophone();
    await setViewport("desktop");
    await render(<Box />);
    const microphone = button("Record a voice message").element();

    expect(rect(microphone).width).toBe(36);
    expect(rect(microphone).height).toBe(36);
    expect(style(microphone).borderRadius).not.toBe("0px");
    field().focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(microphone);
    expect(style(microphone).outlineStyle).toBe("solid");

    await record();
    expect(rect(button("Discard recording").element()).width).toBe(36);
    expect(rect(button("Discard recording").element()).height).toBe(36);
  });

  test("while it records, its button is filled with the danger color, and a dot pulses", async () => {
    fakeMicrophone();
    await emulateMedia({ reducedMotion: "no-preference" });
    await render(<Box />);
    await record();
    // Off the button, so its color isn't the one it has under the pointer.
    await userEvent.hover(field());
    const probe = document.createElement("span");
    probe.style.color = "var(--color-danger)";
    document.body.append(probe);

    // The color fades in, so it's read once the fade is over.
    await expect
      .poll(() => style(button("Stop recording").element()).backgroundColor)
      .toBe(style(probe).color);
    expect(style(one(".nuv-prompt-input__recording-dot")).animationName).toBe(
      "nuv-prompt-input-recording",
    );
    probe.remove();
  });

  test("with less motion the dot doesn't pulse", async () => {
    fakeMicrophone();
    await emulateMedia({ reducedMotion: "reduce" });
    await render(<Box />);
    await record();

    expect(style(one(".nuv-prompt-input__recording-dot")).animationName).toBe(
      "none",
    );
  });

  test("with forced colors the dot is drawn in the text's color, and the stop button keeps its square", async () => {
    fakeMicrophone();
    await emulateMedia({ forcedColors: "active" });
    await render(<Box />);
    await record();
    const probe = document.createElement("span");
    probe.style.color = "CanvasText";
    document.body.append(probe);

    expect(style(one(".nuv-prompt-input__recording-dot")).backgroundColor).toBe(
      style(probe).color,
    );
    expect(
      button("Stop recording").element().querySelector("rect"),
    ).toBeTruthy();
    probe.remove();
  });

  test.each(themes)(
    "passes axe as it waits and as it records, in %s",
    async (theme) => {
      fakeMicrophone();
      const { container } = await renderThemed(theme, <Box />);

      expect(await axe(container)).toHaveNoViolations();
      await record();
      expect(await axe(container)).toHaveNoViolations();
    },
  );
});
