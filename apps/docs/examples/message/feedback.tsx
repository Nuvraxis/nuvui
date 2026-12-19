"use client";

import {
  Message,
  MessageActions,
  MessageContent,
  MessageCopyAction,
  MessageEditAction,
  MessageFeedback,
  type MessageFeedbackValue,
  MessageRetryAction,
} from "@nuvui/chat";
import { useState } from "react";

const question =
  "How many returns came in at the Harbor Street store this week?";
const answer =
  "Fourteen returns came in at Harbor Street this week, nine of them on Monday.";

const said = {
  up: "Marked as a good response.",
  down: "Marked as a bad response.",
};

export default function Example() {
  const [feedback, setFeedback] = useState<MessageFeedbackValue>(null);
  const [last, setLast] = useState("");

  return (
    <div
      style={{
        display: "grid",
        gap: "1rem",
        inlineSize: "100%",
        maxInlineSize: 520,
      }}
    >
      <Message from="user">
        <MessageContent>{question}</MessageContent>
        <MessageActions>
          <MessageEditAction onClick={() => setLast("Editing the question.")} />
        </MessageActions>
      </Message>
      <Message from="assistant">
        <MessageContent>{answer}</MessageContent>
        <MessageActions>
          <MessageCopyAction text={answer} />
          <MessageRetryAction onClick={() => setLast("Asked again.")} />
          <MessageFeedback
            value={feedback}
            onValueChange={(value) => {
              setFeedback(value);
              setLast(value ? said[value] : "Feedback taken back.");
            }}
          />
        </MessageActions>
      </Message>
      <p role="status" style={{ margin: 0, minBlockSize: "1.5em" }}>
        {last}
      </p>
    </div>
  );
}
