import { HorizonWordmark } from "@nuvui/effects/horizon-wordmark";
import type { CSSProperties } from "react";

// The sun, the shadows and the horizon take their colors from CSS
// variables: here a red sun, as at the end of the day, with shadows in the
// theme's main color.
export default function Example() {
  return (
    <HorizonWordmark
      text="See you"
      as="h2"
      className="w-full rounded-lg"
      style={
        {
          background: "var(--color-surface)",
          "--nuv-horizon-wordmark-sun": "var(--color-danger)",
          "--nuv-horizon-wordmark-shadow": "var(--color-primary)",
        } as CSSProperties
      }
    />
  );
}
