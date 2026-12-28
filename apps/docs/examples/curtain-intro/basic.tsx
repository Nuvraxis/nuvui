"use client";

import { CurtainIntro } from "@nuvui/effects/curtain-intro";
import { Button } from "@nuvui/react";
import { useState } from "react";

// cover="parent" keeps it in the box, which has a position. On a page of
// your own, leave it out, and it covers the window.
export default function Example() {
  const [run, setRun] = useState(0);

  return (
    <div className="grid w-full justify-items-center gap-4">
      <div className="relative grid min-h-80 w-full place-items-center overflow-hidden rounded-lg border p-8 text-center">
        <CurtainIntro
          key={run}
          cover="parent"
          words={["Hello", "Hej", "Hola", "Ciao", "Bonjour"]}
        />
        <div className="grid max-w-md gap-2">
          <h2 className="m-0 text-3xl font-semibold">Welcome to Larkspur</h2>
          <p className="m-0" style={{ color: "var(--color-muted-foreground)" }}>
            Press the curtain, or Escape, to lift it at once.
          </p>
        </div>
      </div>
      <Button intent="secondary" onClick={() => setRun(run + 1)}>
        Play again
      </Button>
    </div>
  );
}
