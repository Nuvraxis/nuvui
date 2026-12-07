"use client";

import {
  ModelScene,
  type ModelSceneHandle,
  type ModelSceneModel,
} from "@nuvui/3d";
import { Button } from "@nuvui/react/button";
import { useRef, useState } from "react";

const stock: (ModelSceneModel & { price: string; sku: string })[] = [
  {
    id: "chair",
    src: "/docs/models/chair.glb",
    label: "Oak chair",
    rotation: [0, 25, 0],
    price: "€189",
    sku: "OC-1204",
  },
  {
    id: "crate",
    src: "/docs/models/crate.gltf",
    label: "Pine crate",
    position: [0.65, 0.25, -0.1],
    price: "€45",
    sku: "PC-0310",
  },
  {
    id: "lamp",
    src: "/docs/models/lamp.glb",
    label: "Desk lamp",
    position: [0.6, 0.5, -0.2],
    rotation: [0, -120, 0],
    price: "€72",
    sku: "DL-2207",
  },
  {
    id: "vase",
    src: "/docs/models/vase.glb",
    label: "Vase",
    position: [-0.55, 0, -0.15],
    price: "€38",
    sku: "VS-0915",
  },
];

export default function Example() {
  const [selected, setSelected] = useState<string | null>("lamp");
  const scene = useRef<ModelSceneHandle>(null);
  const item = stock.find((entry) => entry.id === selected);

  return (
    <div style={{ display: "grid", gap: 12, inlineSize: "100%" }}>
      <ModelScene
        label="Reading corner"
        models={stock}
        selected={selected}
        onSelectedChange={setSelected}
        handleRef={scene}
      />
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
          alignItems: "center",
        }}
      >
        {/* Said again when the pick changes, for anyone who can't see the
            scene. */}
        <p aria-live="polite" style={{ margin: 0, flex: "1 1 12rem" }}>
          {item ? (
            <>
              <strong>{item.label}</strong>, {item.sku}, {item.price}
            </>
          ) : (
            "Nothing picked"
          )}
        </p>
        <Button
          intent="secondary"
          size="sm"
          disabled={!item}
          onClick={() => item && scene.current?.show(item.id)}
        >
          Show it
        </Button>
        <Button
          intent="secondary"
          size="sm"
          onClick={() => scene.current?.reset()}
        >
          Whole corner
        </Button>
      </div>
    </div>
  );
}
