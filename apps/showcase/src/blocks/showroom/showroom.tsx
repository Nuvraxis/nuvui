"use client";

import {
  type ModelInfo,
  ModelScene,
  type ModelSceneHandle,
  type ModelSceneModel,
} from "@nuvui/3d";
import { Badge, Button } from "@nuvui/react";
import { useRef, useState } from "react";
import "./showroom.scss";

// A made-up shop's corner. The models are in meters, and stand on the
// floor, except the crate, which is drawn round its middle and is lifted
// by half its height. The lamp stands on it.
const pieces: (ModelSceneModel & {
  price: string;
  material: string;
  stock: number;
})[] = [
  {
    id: "chair",
    src: "/models/chair.glb",
    label: "Fernhill chair",
    rotation: [0, 25, 0],
    price: "€189",
    material: "Oak and steel",
    stock: 6,
  },
  {
    id: "crate",
    src: "/models/crate.gltf",
    label: "Pinewood crate",
    position: [0.7, 0.25, -0.1],
    price: "€45",
    material: "Pine",
    stock: 14,
  },
  {
    id: "lamp",
    src: "/models/lamp.glb",
    label: "Arlo desk lamp",
    position: [0.84, 0.5, -0.24],
    rotation: [0, -120, 0],
    price: "€72",
    material: "Steel and painted aluminum",
    stock: 0,
  },
  {
    id: "vase",
    src: "/models/vase.glb",
    label: "Tallis vase",
    position: [-0.6, 0, -0.2],
    price: "€38",
    material: "Glazed stoneware",
    stock: 3,
  },
  {
    id: "mug",
    src: "/models/mug.glb",
    label: "Harbor mug",
    position: [-0.3, 0, 0.35],
    price: "€14",
    material: "Glazed stoneware",
    stock: 22,
  },
];

// Width, height and depth in centimeters, from the model's own meters.
const centimeters = (size: ModelInfo["size"]) =>
  size.map((meters) => Math.round(meters * 100)).join(" × ");

export default function Showroom() {
  const [selected, setSelected] = useState<string | null>("chair");
  const [sizes, setSizes] = useState<Record<string, ModelInfo["size"]>>({});
  const scene = useRef<ModelSceneHandle>(null);
  const piece = pieces.find((entry) => entry.id === selected);
  const size = piece ? sizes[piece.id] : undefined;

  return (
    <div className="showroom">
      <header className="showroom__head">
        <p className="showroom__eyebrow">Spring collection</p>
        <h1 className="showroom__title">The reading corner</h1>
      </header>

      <div className="showroom__body">
        <ModelScene
          className="showroom__scene"
          label="The reading corner: a chair, a crate with a lamp on it, a vase and a mug"
          models={pieces}
          selected={selected}
          onSelectedChange={setSelected}
          handleRef={scene}
          camera={{ azimuth: 20, elevation: 20, distance: 0.75 }}
          onLoad={(id, info) =>
            setSizes((was) => ({ ...was, [id]: info.size }))
          }
        />

        <section className="showroom__panel" aria-labelledby="showroom-piece">
          {piece ? (
            <>
              <h2 id="showroom-piece" className="showroom__name">
                {piece.label}
              </h2>
              <p className="showroom__price">{piece.price}</p>
              <dl className="showroom__facts">
                <dt>Material</dt>
                <dd>{piece.material}</dd>
                <dt>Size</dt>
                <dd>{size ? `${centimeters(size)} cm` : "Measuring"}</dd>
                <dt>In stock</dt>
                <dd>
                  {piece.stock > 0 ? (
                    <Badge intent="success">{piece.stock} in stock</Badge>
                  ) : (
                    <Badge intent="warning">Back in three weeks</Badge>
                  )}
                </dd>
              </dl>
              <div className="showroom__actions">
                <Button disabled={piece.stock === 0}>Add to basket</Button>
                <Button
                  intent="secondary"
                  onClick={() => scene.current?.show(piece.id)}
                >
                  Show it
                </Button>
              </div>
            </>
          ) : (
            <>
              <h2 id="showroom-piece" className="showroom__name">
                Pick a piece
              </h2>
              <p className="showroom__hint">
                Press a piece or its name in the corner to see what it is.
              </p>
            </>
          )}
          <Button
            intent="ghost"
            className="showroom__whole"
            onClick={() => scene.current?.reset()}
          >
            See the whole corner
          </Button>
        </section>
      </div>
    </div>
  );
}
