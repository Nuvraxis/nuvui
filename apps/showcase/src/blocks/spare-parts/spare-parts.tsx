"use client";

import {
  type ModelInfo,
  ModelScene,
  type ModelSceneHandle,
  type ModelSceneModel,
} from "@nuvui/3d";
import { Badge, type BadgeProps, Button } from "@nuvui/react";
import { useRef, useState } from "react";
import "./spare-parts.scss";

type Stock = "ok" | "low" | "out";

// A made-up pump and the parts printed for it. The pump is in meters, and
// the printed parts in millimeters, scaled by 0.001 to stand beside it at
// their own size.
const parts: (ModelSceneModel & {
  code: string;
  stock: Stock;
  units: "m" | "mm";
})[] = [
  {
    id: "pump",
    src: "/models/pump.glb",
    label: "Feed pump P-204",
    code: "P-204",
    stock: "ok",
    units: "m",
  },
  {
    id: "bracket",
    src: "/models/bracket.stl",
    label: "Pipe bracket",
    position: [0.42, 0, 0.12],
    scale: 0.001,
    code: "BR-40",
    stock: "low",
    units: "mm",
  },
  {
    id: "gear",
    src: "/models/gear.stl",
    label: "Drive gear",
    position: [0.42, 0, -0.16],
    scale: 0.001,
    code: "GR-18",
    stock: "out",
    units: "mm",
  },
];

const stocks: Record<Stock, { label: string; intent: BadgeProps["intent"] }> = {
  ok: { label: "In stock", intent: "success" },
  low: { label: "2 left", intent: "warning" },
  out: { label: "Print one", intent: "danger" },
};

// A model's size in millimeters, from its own units.
const millimeters = (size: ModelInfo["size"], units: "m" | "mm") =>
  size
    .map((value) => Math.round(units === "m" ? value * 1000 : value))
    .join(" × ");

export default function SpareParts() {
  const [selected, setSelected] = useState<string | null>(null);
  const [sizes, setSizes] = useState<Record<string, ModelInfo["size"]>>({});
  const scene = useRef<ModelSceneHandle>(null);

  return (
    <div className="spare-parts">
      <header className="spare-parts__head">
        <p className="spare-parts__eyebrow">Maintenance, line 2</p>
        <h1 className="spare-parts__title">Spare parts for P-204</h1>
      </header>

      <ModelScene
        className="spare-parts__scene"
        label="Feed pump P-204 with its printed spare parts beside it"
        models={parts}
        selected={selected}
        onSelectedChange={setSelected}
        handleRef={scene}
        camera={{ azimuth: 20, elevation: 30 }}
        onLoad={(id, info) => setSizes((was) => ({ ...was, [id]: info.size }))}
      />

      <div className="spare-parts__table">
        <table>
          <caption className="spare-parts__caption">
            Parts, picked in the scene or here
          </caption>
          <thead>
            <tr>
              <th scope="col">Part</th>
              <th scope="col">Code</th>
              <th scope="col">Size, mm</th>
              <th scope="col">Stock</th>
              <th scope="col">
                <span className="spare-parts__hidden">Show</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {parts.map((part) => {
              const size = sizes[part.id];
              return (
                <tr
                  key={part.id}
                  aria-current={part.id === selected ? "true" : undefined}
                  className="spare-parts__row"
                >
                  <th scope="row">{part.label}</th>
                  <td>{part.code}</td>
                  <td className="spare-parts__number">
                    {size ? millimeters(size, part.units) : "Measuring"}
                  </td>
                  <td>
                    <Badge intent={stocks[part.stock].intent}>
                      {stocks[part.stock].label}
                    </Badge>
                  </td>
                  <td>
                    <Button
                      intent="secondary"
                      size="sm"
                      aria-label={`Show ${part.label}`}
                      onClick={() => {
                        setSelected(part.id);
                        scene.current?.show(part.id);
                      }}
                    >
                      Show
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
