import { ModelScene, type ModelSceneModel } from "@nuvui/3d";

// The models are in meters. A crate is drawn round its middle, so it's
// lifted by half its height to stand on the floor, and what stands on it
// is lifted by the whole.
const corner: ModelSceneModel[] = [
  {
    id: "chair",
    src: "/docs/models/chair.glb",
    label: "Oak chair",
    rotation: [0, 25, 0],
  },
  {
    id: "crate",
    src: "/docs/models/crate.gltf",
    label: "Pine crate",
    position: [0.65, 0.25, -0.1],
  },
  {
    id: "lamp",
    src: "/docs/models/lamp.glb",
    label: "Desk lamp",
    position: [0.6, 0.5, -0.2],
    rotation: [0, -120, 0],
  },
  {
    id: "vase",
    src: "/docs/models/vase.glb",
    label: "Vase",
    position: [-0.55, 0, -0.15],
  },
];

export default function Example() {
  return <ModelScene label="Reading corner" models={corner} />;
}
