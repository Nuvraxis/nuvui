"use client";

import { GlassReveal } from "@nuvui/effects/glass-reveal";
import { Button } from "@nuvui/react";
import { useState } from "react";
import { lake } from "../pixel-reveal/pictures";

export default function Example() {
  const [run, setRun] = useState(0);

  return (
    <div className="grid w-full max-w-xl justify-items-center gap-4">
      <GlassReveal
        key={run}
        trigger="mount"
        src={lake}
        alt="A lake in a forest at dawn"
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
