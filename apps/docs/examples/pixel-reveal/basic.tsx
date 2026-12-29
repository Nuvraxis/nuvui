"use client";

import { PixelReveal } from "@nuvui/effects/pixel-reveal";
import { Button } from "@nuvui/react";
import { useState } from "react";
import { coast } from "./pictures";

// A new key draws it again, so it plays again.
export default function Example() {
  const [run, setRun] = useState(0);

  return (
    <div className="grid w-full max-w-xl justify-items-center gap-4">
      <PixelReveal
        key={run}
        trigger="mount"
        src={coast}
        alt="A bay at sunset, with cliffs on both sides"
        width={800}
        height={600}
        className="w-full rounded-lg"
      />
      <Button intent="secondary" onClick={() => setRun(run + 1)}>
        Play again
      </Button>
    </div>
  );
}
