import { ModelScene, type ModelSceneModel } from "@nuvui/3d";

// The pump is in meters, and the bracket and the gear, made to be
// printed, are in millimeters. Scaled by 0.001 they're in meters too, and
// stand beside the pump at their own size.
const bench: ModelSceneModel[] = [
  {
    id: "pump",
    src: "/docs/models/pump.glb",
    label: "Pump",
    description: "On a plate 60 centimeters long",
  },
  {
    id: "bracket",
    src: "/docs/models/bracket.stl",
    label: "Bracket",
    description: "40 by 30 millimeters, to hold the pipe",
    position: [0.42, 0, 0.12],
    scale: 0.001,
  },
  {
    id: "gear",
    src: "/docs/models/gear.stl",
    label: "Gear",
    description: "50 millimeters across, for the motor",
    position: [0.42, 0, -0.16],
    scale: 0.001,
  },
];

export default function Example() {
  return (
    <ModelScene
      label="Pump with its spare parts"
      models={bench}
      camera={{ azimuth: 20, elevation: 30 }}
    />
  );
}
