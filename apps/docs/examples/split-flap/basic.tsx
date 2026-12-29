"use client";

import { SplitFlap } from "@nuvui/effects/split-flap";
import { Button } from "@nuvui/react";
import { useState } from "react";

const destinations = ["LISBON", "OSLO", "KRAKOW", "VALENCIA", "TALLINN"];

export default function Example() {
  const [index, setIndex] = useState(0);

  return (
    <div className="grid justify-items-center gap-6">
      <SplitFlap
        value={destinations[index] ?? ""}
        length={8}
        className="text-4xl"
      />
      <Button
        intent="secondary"
        onClick={() => setIndex((index + 1) % destinations.length)}
      >
        Next departure
      </Button>
    </div>
  );
}
