"use client";

import { GlassReveal } from "@nuvui/effects/glass-reveal";
import { Button } from "@nuvui/react";
import { useState } from "react";
import { peaks } from "../pixel-reveal/pictures";

// Smaller blocks, more of them, and a slower clearing.
export default function Example() {
  const [run, setRun] = useState(0);

  return (
    <div className="grid w-full max-w-xl justify-items-center gap-4">
      <GlassReveal
        key={run}
        trigger="mount"
        columns={16}
        duration={2600}
        src={peaks}
        alt="Mountains with snow on them, under an evening sky"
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
