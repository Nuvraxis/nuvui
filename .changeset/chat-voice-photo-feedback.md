---
"@nuvui/chat": minor
---

Voice, photos and feedback in a chat.

- `PromptInputVoice` records from the microphone, in every browser. With `transcribe`, the recording is handed to your speech-to-text service and the words it returns go into the field, to be read over and sent. Without it, the recording waits in the box as a voice message and is sent as a file. While it records, the same button stops it, a second one throws it away, and how long it has been going is shown beside them. Nothing can be sent until it's over, and it stops by itself after `maxDuration` seconds. `onError` says when the microphone wasn't allowed, isn't there, or `transcribe` failed. It isn't drawn where the browser can't record.
- `PromptInputCamera` opens a phone's camera, the one on the back or with `facing="user"` the one facing the person, and adds the photo to the box as a file.
- `Attachment` plays a sound given as `audio`: a button in place of the icon, a line that fills as it plays, and how long it is in place of the size. Only one plays at a time. A voice message waiting in the prompt box plays the same way.
- `MessageFeedback` is a thumb up and a thumb down for a reply, toggle buttons of which one at most is pressed. `MessageRetryAction` and `MessageEditAction` are the actions "Try again" and "Edit", with their icons.
