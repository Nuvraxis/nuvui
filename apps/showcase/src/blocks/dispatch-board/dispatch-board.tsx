"use client";

import { SplitFlap } from "@nuvui/effects/split-flap";
import { Button } from "@nuvui/react";
import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import "./dispatch-board.scss";

// Made-up vans and rounds, for a made-up depot.
const runs = [
  { time: "06:10", round: "NORTH LOOP", van: "VAN 12", bay: "3" },
  { time: "06:25", round: "HARBOUR", van: "VAN 04", bay: "1" },
  { time: "06:40", round: "OLD TOWN", van: "VAN 09", bay: "5" },
  { time: "06:55", round: "RIVERSIDE", van: "VAN 15", bay: "2" },
  { time: "07:10", round: "AIRPORT", van: "VAN 07", bay: "4" },
  { time: "07:25", round: "HILLTOP", van: "VAN 11", bay: "6" },
  { time: "07:40", round: "MARKET", van: "VAN 02", bay: "3" },
  { time: "07:55", round: "WEST END", van: "VAN 18", bay: "1" },
];

// What each row of the board says, from the top.
const statuses = ["LEAVING", "LOADING", "LOADING", "ON TIME", "ON TIME"];

// How often the board moves on: the van at the top leaves, and the rest
// move up a row.
const every = 6000;

export default function DispatchBoard() {
  const [first, setFirst] = useState(0);
  // The board changes by itself, so it needs a way to stop it.
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(
      () => setFirst((now) => (now + 1) % runs.length),
      every,
    );
    return () => window.clearInterval(timer);
  }, [paused]);

  // The list goes round, so there's always a van for every row.
  const rows = statuses.map((status, index) => ({
    ...(runs[(first + index) % runs.length] as (typeof runs)[number]),
    status,
  }));

  return (
    <main className="dispatch-board">
      <div className="dispatch-board__panel">
        <header className="dispatch-board__head">
          <div>
            <h1 className="dispatch-board__title">Eastside depot</h1>
            <p className="dispatch-board__lead">Departures this morning</p>
          </div>
          <Button
            intent="secondary"
            size="sm"
            aria-pressed={paused}
            onClick={() => setPaused((now) => !now)}
          >
            {paused ? (
              <Play aria-hidden="true" size={16} />
            ) : (
              <Pause aria-hidden="true" size={16} />
            )}
            Pause updates
          </Button>
        </header>
        {/* On a phone the board scrolls sideways, and a box that scrolls
            has to be reachable by keyboard. */}
        <section
          className="dispatch-board__scroll"
          aria-label="Departures"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: a box that scrolls sideways has to be reachable by keyboard
          tabIndex={0}
        >
          <table className="dispatch-board__table">
            <thead>
              <tr>
                <th scope="col" className="dispatch-board__label">
                  Time
                </th>
                <th scope="col" className="dispatch-board__label">
                  Round
                </th>
                <th scope="col" className="dispatch-board__label">
                  Van
                </th>
                <th scope="col" className="dispatch-board__label">
                  Bay
                </th>
                <th scope="col" className="dispatch-board__label">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                // A row keeps its place on the board, so its cells flip to
                // the next van rather than being drawn again.
                <tr key={index}>
                  <td>
                    <SplitFlap value={row.time} length={5} />
                  </td>
                  <td>
                    <SplitFlap value={row.round} length={10} />
                  </td>
                  <td>
                    <SplitFlap value={row.van} length={6} />
                  </td>
                  <td>
                    <SplitFlap value={row.bay} length={1} />
                  </td>
                  <td>
                    <SplitFlap
                      value={row.status}
                      length={7}
                      className="dispatch-board__status"
                      data-status={
                        row.status === "LEAVING" ? "leaving" : undefined
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </main>
  );
}
