"use client";

import { CurtainIntro } from "@nuvui/effects/curtain-intro";
import { GlassReveal } from "@nuvui/effects/glass-reveal";
import { HorizonWordmark } from "@nuvui/effects/horizon-wordmark";
import { ImageTrail } from "@nuvui/effects/image-trail";
import { PixelReveal } from "@nuvui/effects/pixel-reveal";
import { StackIntro } from "@nuvui/effects/stack-intro";
import { Button } from "@nuvui/react";
import { ArrowRight } from "lucide-react";
import { city, coast, dunes, hills, lake, landscapes, peaks } from "./pictures";
import "./walking-tours.scss";

// Made-up routes, for a made-up company.
const routes = [
  {
    name: "Cliff path",
    picture: hills,
    alt: "Green hills with a road over them",
    length: "38 km over 3 days",
    glass: true,
  },
  {
    name: "Lake circuit",
    picture: lake,
    alt: "A lake in a forest at dawn",
    length: "52 km over 4 days",
    glass: false,
  },
  {
    name: "High pass",
    picture: peaks,
    alt: "Mountains with snow on them, under an evening sky",
    length: "64 km over 5 days",
    glass: true,
  },
];

export default function WalkingTours() {
  return (
    <main className="walking-tours">
      {/* Over the whole window as the page opens. A press or Escape lifts
          it at once, and it isn't shown to anyone who asked for less
          motion. */}
      <CurtainIntro words={["Hello", "Hallo", "Hola", "Ciao", "Bonjour"]} />

      <StackIntro
        className="walking-tours__hero"
        images={[city, dunes, lake, hills]}
        src={coast}
        alt=""
      >
        <div className="walking-tours__intro">
          <h1 className="walking-tours__title">
            Walk the coast, a day at a time
          </h1>
          <p className="walking-tours__lead">
            Routes from an afternoon to a week, with your bags carried on to the
            next inn.
          </p>
          <Button asChild size="lg">
            <a href="#routes">
              See the routes
              <ArrowRight aria-hidden="true" size={18} />
            </a>
          </Button>
        </div>
      </StackIntro>

      <section
        id="routes"
        className="walking-tours__routes"
        aria-labelledby="walking-tours-routes"
      >
        <h2 className="walking-tours__heading" id="walking-tours-routes">
          Three routes to start with
        </h2>
        <ul className="walking-tours__list">
          {routes.map((route) => {
            // Each picture arrives the first time it's scrolled into view.
            const Picture = route.glass ? GlassReveal : PixelReveal;
            return (
              <li key={route.name} className="walking-tours__route">
                <Picture
                  className="walking-tours__picture"
                  src={route.picture}
                  alt={route.alt}
                  width={800}
                  height={600}
                />
                <h3 className="walking-tours__name">{route.name}</h3>
                <p className="walking-tours__length">{route.length}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <ImageTrail className="walking-tours__trail" images={landscapes}>
        <h2 className="walking-tours__heading">
          Where our walkers went last summer
        </h2>
        <p className="walking-tours__lead">
          Move the pointer over this box, or tap it.
        </p>
      </ImageTrail>

      <footer className="walking-tours__footer">
        <HorizonWordmark text="Larkspur" className="walking-tours__wordmark" />
        <p className="walking-tours__small">
          Larkspur Walks, 14 Harbour Row. Made-up routes, for an example.
        </p>
      </footer>
    </main>
  );
}
