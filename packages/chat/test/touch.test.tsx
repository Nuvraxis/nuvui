import "@nuvui/react/styles.css";
import "../src/styles/index.scss";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import {
  Attachment,
  Attachments,
  CodeBlock,
  Conversation,
  ConversationContent,
  ConversationScrollButton,
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  MessageFeedback,
  MessageRetryAction,
  PromptInput,
  PromptInputAttach,
  PromptInputAttachments,
  PromptInputCamera,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputVoice,
  PromptSuggestion,
  PromptSuggestions,
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
  Source,
  Sources,
  SourcesContent,
  SourcesTrigger,
  ThreadList,
  ThreadListItem,
  ToolCall,
  ToolCallApproval,
  ToolCallTrigger,
} from "../src";
import { Markdown } from "../src/components/markdown";

// This file runs in a browser context of its own, one that reports a touch
// screen, at the width of a phone. What a mouse and a keyboard do is
// checked next to each component.

const rect = (element: Element) => element.getBoundingClientRect();
const field = () =>
  page
    .getByRole("textbox", { name: "Message" })
    .element() as HTMLTextAreaElement;

function Box(props: {
  onSubmit?: (text: string) => void;
  submitOnEnter?: boolean;
}) {
  return (
    <PromptInput onSubmit={props.onSubmit}>
      <PromptInputTextarea
        aria-label="Message"
        submitOnEnter={props.submitOnEnter}
      />
      <PromptInputToolbar>
        <PromptInputSubmit />
      </PromptInputToolbar>
    </PromptInput>
  );
}

test("the button to send is 44px, and the text is 16px so the page doesn't zoom", async () => {
  await render(<Box />);
  const button = rect(page.getByRole("button", { name: "Send" }).element());

  expect(button.width).toBe(44);
  expect(button.height).toBe(44);
  expect(getComputedStyle(field()).fontSize).toBe("16px");
});

test("the text stays 16px whatever the variable for a mouse says", async () => {
  await render(
    <div style={{ "--nuv-prompt-input-font-size": "12px" } as never}>
      <Box />
    </div>,
  );

  expect(getComputedStyle(field()).fontSize).toBe("16px");
});

test("Enter starts a new line, and the button sends", async () => {
  const onSubmit = vi.fn();
  await render(<Box onSubmit={onSubmit} />);
  field().focus();

  await userEvent.keyboard("One{Enter}Two");
  expect(field().value).toBe("One\nTwo");
  expect(onSubmit).not.toHaveBeenCalled();

  await page.getByRole("button", { name: "Send" }).click();
  expect(onSubmit.mock.calls[0]?.[0]).toBe("One\nTwo");
  expect(field().value).toBe("");
});

test("with submitOnEnter, Enter sends here as well", async () => {
  const onSubmit = vi.fn();
  await render(<Box onSubmit={onSubmit} submitOnEnter />);
  field().focus();

  await userEvent.keyboard("Hello{Enter}");

  expect(onSubmit.mock.calls[0]?.[0]).toBe("Hello");
});

test("a press on the box's edge puts the caret in the field", async () => {
  await render(<Box />);
  const row = document.querySelector(
    ".nuv-prompt-input__toolbar",
  ) as HTMLElement;

  await userEvent.click(row, { position: { x: 100, y: 10 } });

  expect(document.activeElement).toBe(field());
});

test("an action under a message and a suggestion are 44px tall", async () => {
  await render(
    <>
      <Message from="assistant">
        <MessageContent>Done.</MessageContent>
        <MessageActions>
          <MessageAction label="Try again">R</MessageAction>
        </MessageActions>
      </Message>
      <PromptSuggestions>
        <PromptSuggestion>Draft a reminder</PromptSuggestion>
      </PromptSuggestions>
    </>,
  );
  const action = rect(
    page.getByRole("button", { name: "Try again" }).element(),
  );

  expect(action.width).toBe(44);
  expect(action.height).toBe(44);
  expect(
    rect(page.getByRole("button", { name: "Draft a reminder" }).element())
      .height,
  ).toBe(44);
});

test("the button to the latest message is 44px, and a press goes there", async () => {
  await render(
    <Conversation style={{ height: 300 }}>
      <ConversationContent aria-label="Support">
        <div style={{ flex: "none", height: 1200 }}>Long</div>
      </ConversationContent>
      <ConversationScrollButton />
    </Conversation>,
  );
  const log = page.getByRole("log").element();
  log.scrollTop = 0;
  const button = page.getByRole("button", { name: "Go to the latest message" });
  await expect.element(button).toBeVisible();

  expect(rect(button.element()).width).toBe(44);
  expect(rect(button.element()).height).toBe(44);
  await button.click();

  await expect
    .poll(
      () => Math.round(log.scrollHeight - log.scrollTop - log.clientHeight),
      { timeout: 3000 },
    )
    .toBe(0);
});

test("on a phone the messages have 16px either side, and nothing is wider than the screen", async () => {
  await render(
    <Conversation style={{ height: 300 }}>
      <ConversationContent aria-label="Support">
        <Message from="user">
          <MessageContent>{"word ".repeat(40)}</MessageContent>
        </Message>
        <Message from="assistant">
          <MessageContent>
            {`https://example.com/${"a".repeat(200)}`}
          </MessageContent>
        </Message>
      </ConversationContent>
    </Conversation>,
  );
  const log = rect(page.getByRole("log").element());
  const message = rect(document.querySelector(".nuv-message") as Element);

  expect(message.left - log.left).toBe(16);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
    window.innerWidth,
  );
});

test("the button to attach and the one that takes a file out are 44px", async () => {
  await render(
    <PromptInput defaultFiles={[new File(["x"], "a.txt")]}>
      <PromptInputAttachments />
      <PromptInputTextarea aria-label="Message" />
      <PromptInputToolbar>
        <PromptInputAttach />
        <PromptInputSubmit />
      </PromptInputToolbar>
    </PromptInput>,
  );
  const attach = rect(
    page.getByRole("button", { name: "Attach files" }).element(),
  );
  const remove = rect(
    page.getByRole("button", { name: "Remove a.txt" }).element(),
  );

  expect(attach.width).toBe(44);
  expect(attach.height).toBe(44);
  expect(remove.width).toBe(44);
  expect(remove.height).toBe(44);
});

test("the buttons that take a photo and record are 44px, and so is the one that throws a recording away", async () => {
  const audio = new AudioContext();
  vi.spyOn(navigator.mediaDevices, "getUserMedia").mockImplementation(
    async () => audio.createMediaStreamDestination().stream,
  );
  await render(
    <PromptInput>
      <PromptInputTextarea aria-label="Message" />
      <PromptInputToolbar>
        <PromptInputCamera />
        <PromptInputVoice />
        <PromptInputSubmit />
      </PromptInputToolbar>
    </PromptInput>,
  );
  const size = (name: string) =>
    rect(page.getByRole("button", { name, exact: true }).element());

  expect(size("Take a photo").width).toBe(44);
  expect(size("Take a photo").height).toBe(44);
  expect(size("Record a voice message").width).toBe(44);
  await page.getByRole("button", { name: "Record a voice message" }).click();
  await expect
    .element(page.getByRole("button", { name: "Stop recording" }))
    .toBeInTheDocument();
  expect(size("Stop recording").height).toBe(44);
  expect(size("Discard recording").width).toBe(44);
  expect(size("Discard recording").height).toBe(44);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
    window.innerWidth,
  );
  vi.restoreAllMocks();
  await audio.close();
});

test("the button that plays a voice message is 44px, and a tap plays it", async () => {
  const play = vi
    .spyOn(HTMLMediaElement.prototype, "play")
    .mockImplementation(function (this: HTMLMediaElement) {
      this.dispatchEvent(new Event("play"));
      return Promise.resolve();
    });
  await render(
    <Attachments aria-label="Files">
      <Attachment name="Voice message.webm" audio="data:," duration={8} />
    </Attachments>,
  );
  const button = page.getByRole("button", { name: "Play Voice message.webm" });

  expect(rect(button.element()).width).toBe(44);
  expect(rect(button.element()).height).toBe(44);
  await button.click();
  expect(play).toHaveBeenCalledTimes(1);
  await expect
    .element(page.getByRole("button", { name: "Pause Voice message.webm" }))
    .toBeInTheDocument();
  play.mockRestore();
});

test("the thumbs and the button to try again are 44px", async () => {
  await render(
    <MessageActions>
      <MessageRetryAction />
      <MessageFeedback />
    </MessageActions>,
  );

  for (const name of ["Try again", "Good response", "Bad response"]) {
    const button = rect(page.getByRole("button", { name }).element());
    expect(button.width).toBe(44);
    expect(button.height).toBe(44);
  }
});

test("a file in a message has a button of 44px too, and stays inside the screen", async () => {
  await render(
    <Attachments aria-label="Files">
      <Attachment
        name={`${"a-very-long-name-".repeat(8)}.pdf`}
        size={1}
        onRemove={() => {}}
      />
    </Attachments>,
  );
  const button = rect(page.getByRole("button").element());

  expect(button.width).toBe(44);
  expect(button.height).toBe(44);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
    window.innerWidth,
  );
});

test("the lines that open sources and reasoning are 44px tall, and a tap opens them", async () => {
  await render(
    <>
      <Sources>
        <SourcesTrigger>1 source</SourcesTrigger>
        <SourcesContent>
          <Source href="https://example.com/a" title="A" />
        </SourcesContent>
      </Sources>
      <Reasoning>
        <ReasoningTrigger />
        <ReasoningContent>It looked.</ReasoningContent>
      </Reasoning>
    </>,
  );
  const sources = page.getByRole("button", { name: "1 source" });
  const reasoning = page.getByRole("button", { name: "Reasoning" });

  expect(rect(sources.element()).height).toBe(44);
  expect(rect(reasoning.element()).height).toBe(44);

  await sources.click();
  await reasoning.click();

  expect(sources.element().getAttribute("aria-expanded")).toBe("true");
  expect(reasoning.element().getAttribute("aria-expanded")).toBe("true");
  expect(rect(page.getByRole("link").element()).height).toBeGreaterThanOrEqual(
    44,
  );
});

test("a tool call's top line and its two buttons are 44px tall", async () => {
  await render(
    <ToolCall status="approval">
      <ToolCallTrigger>Send a reminder</ToolCallTrigger>
      <ToolCallApproval>Send it?</ToolCallApproval>
    </ToolCall>,
  );

  for (const button of page.getByRole("button").elements()) {
    expect(rect(button).height).toBeGreaterThanOrEqual(44);
  }
  expect(page.getByRole("button").elements()).toHaveLength(3);
});

test("a conversation in the list is 44px tall, and a tap opens it", async () => {
  const onValueChange = vi.fn();
  await render(
    <ThreadList aria-label="Conversations" onValueChange={onValueChange}>
      <ThreadListItem value="a">One</ThreadListItem>
      <ThreadListItem value="b">Two</ThreadListItem>
    </ThreadList>,
  );
  const row = page.getByRole("row", { name: "Two" });

  expect(rect(row.element()).height).toBe(44);
  await row.click();

  expect(onValueChange).toHaveBeenCalledWith("b");
});

test("a block of code's button is 44px, and long code scrolls inside the screen", async () => {
  await render(
    <CodeBlock code={`const long = "${"x".repeat(300)}";`} language="ts" />,
  );
  const button = rect(
    page.getByRole("button", { name: "Copy code" }).element(),
  );
  const box = page.getByRole("group", { name: "Code" }).element();

  expect(button.width).toBe(44);
  expect(button.height).toBe(44);
  expect(box.scrollWidth).toBeGreaterThan(box.clientWidth);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
    window.innerWidth,
  );
});

test("markdown's wide table and long code scroll in boxes of their own, and the page doesn't", async () => {
  await render(
    <Markdown>
      {
        '| Invoice number | Customer name | Amount owed | Days late | Sent on |\n| - | - | -: | -: | - |\n| INV-1042 | Contoso Limited | 4,200 | 12 | 29 September |\n\n```ts\nconst long = "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx";\n```'
      }
    </Markdown>,
  );
  const table = page.getByRole("group", { name: "Table" }).element();

  expect(table.scrollWidth).toBeGreaterThan(table.clientWidth);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
    window.innerWidth,
  );
});
