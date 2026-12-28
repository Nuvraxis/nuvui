"use client";

import { PixelReveal } from "@nuvui/effects/pixel-reveal";
import { Button } from "@nuvui/react";
import { useState } from "react";
import { city, hills } from "./pictures";

// Fewer steps start from smaller blocks, and are over sooner.
export default function Example() {
  const [run, setRun] = useState(0);

  return (
    <div className="grid w-full max-w-2xl justify-items-center gap-4">
      <div className="grid w-full grid-cols-2 gap-4">
        <figure className="m-0 grid gap-2">
          <PixelReveal
            key={run}
            trigger="mount"
            steps={3}
            duration={900}
            src={hills}
            alt="Green hills with a road over them"
            width={800}
            height={600}
            className="rounded-lg"
          />
          <figcaption className="text-sm">3 steps</figcaption>
        </figure>
        <figure className="m-0 grid gap-2">
          <PixelReveal
            key={run}
            trigger="mount"
            steps={7}
            duration={2200}
            src={city}
            alt="A city at night, with lit windows"
            width={800}
            height={600}
            className="rounded-lg"
          />
          <figcaption className="text-sm">7 steps</figcaption>
        </figure>
      </div>
      <Button intent="secondary" onClick={() => setRun(run + 1)}>
        Play again
      </Button>
    </div>
  );
}
