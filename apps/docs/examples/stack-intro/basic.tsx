"use client";

import { StackIntro } from "@nuvui/effects/stack-intro";
import { Button } from "@nuvui/react";
import { useState } from "react";
import { city, coast, dunes, hills, lake } from "../pixel-reveal/pictures";

export default function Example() {
  const [run, setRun] = useState(0);

  return (
    <div className="grid w-full justify-items-center gap-4">
      <StackIntro
        key={run}
        images={[city, dunes, lake, hills]}
        src={coast}
        alt=""
        className="grid min-h-96 w-full place-items-center rounded-lg p-8 text-center"
      >
        <div className="grid max-w-md gap-2 rounded-lg bg-black/45 p-6 text-white">
          <h2 className="m-0 text-3xl font-semibold">Walks along the coast</h2>
          <p className="m-0">Twelve routes, from an hour to a whole day.</p>
        </div>
      </StackIntro>
      <Button intent="secondary" onClick={() => setRun(run + 1)}>
        Play again
      </Button>
    </div>
  );
}
