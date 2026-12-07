---
"@nuvui/3d": minor
---

`ModelScene`, several 3D models in one view. Each model in `models` is placed by `position`, `rotation` in degrees and `scale`, in the models' own units, and named on a tag that stands over it and follows it as the view turns. A press or a tap on a model or its tag picks it, `selected` with `onSelectedChange` keeps which, and `handleRef` has `show(id)` to frame a model and `reset()`. The tags are a listbox the keys go along. The models load side by side, and one that can't be shown keeps its tag and says so. It's at `@nuvui/3d/model-scene`, with its styles at `@nuvui/3d/css/model-scene.css`.
