"use client";

import { SplitFlap } from "@nuvui/effects/split-flap";
import { Button } from "@nuvui/react";
import { useState } from "react";

// Made-up services. Each column is padded to its own width, so the cells
// line up from one row to the next.
// A row keeps its place, so its cells flip to the new service.
const boards = [
  [
    ["08:15", "LISBON", "ON TIME"],
    ["08:40", "OSLO", "BOARDING"],
    ["09:05", "KRAKOW", "DELAYED"],
  ],
  [
    ["08:40", "OSLO", "CLOSED"],
    ["09:05", "KRAKOW", "BOARDING"],
    ["09:30", "VALENCIA", "ON TIME"],
  ],
];

export default function Example() {
  const [board, setBoard] = useState(0);
  const rows = boards[board] ?? [];

  return (
    <div className="grid justify-items-center gap-6">
      <table className="border-separate border-spacing-x-3 border-spacing-y-2 text-lg">
        <thead>
          <tr className="text-left text-sm">
            <th>Time</th>
            <th>To</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([time, place, status], row) => (
            <tr key={row}>
              <td>
                <SplitFlap value={time ?? ""} length={5} />
              </td>
              <td>
                <SplitFlap value={place ?? ""} length={8} />
              </td>
              <td>
                <SplitFlap value={status ?? ""} length={8} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Button intent="secondary" onClick={() => setBoard(1 - board)}>
        Update the board
      </Button>
    </div>
  );
}
