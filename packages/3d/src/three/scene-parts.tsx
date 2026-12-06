"use client";

// What a viewer's scene and a scene of several models both draw with. It's
// only loaded with them, once a model is shown.
import { useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Color, PMREMGenerator, SRGBColorSpace } from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { ModelViewerError } from "../core/error";
import type { Rgb } from "../core/theme";

// The camera's field of view from top to bottom, in degrees.
export const fov = 40;
// How fast a model turns by itself, in degrees a second: a turn in 30
// seconds.
export const rotation = 12;
// How long the browser has to give the drawing back once it's taken it,
// in milliseconds, before it's said that it can't be drawn.
const lostFor = 5000;

export const colorOf = (rgb: Rgb) => new Color().setRGB(...rgb, SRGBColorSpace);

// Kept up to date in a layout effect, so the framing, which is one too,
// reads this render's props and not the last one's.
export function useLatest<T>(value: T) {
  const ref = useRef(value);
  useLayoutEffect(() => {
    ref.current = value;
  });
  return ref;
}

export const toError = (error: unknown) =>
  error instanceof ModelViewerError
    ? error
    : new ModelViewerError("parse", "The model couldn't be read.", {
        cause: error,
      });

// Light from all round, made here from boxes in a room and not from a
// file, so metal and gloss look right and nothing is downloaded.
export function Lights({ ground }: { ground: Rgb }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const invalidate = useThree((state) => state.invalidate);
  const groundColor = useMemo(() => colorOf(ground), [ground]);

  useEffect(() => {
    const generator = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    // A cube of 128 pixels a side and not three's 256: it looks the same
    // in a viewer, and where the browser draws on the processor, with no
    // graphics card, it's ready in under half the time. three before 0.174
    // has no size, and makes 256.
    const environment = generator.fromScene(room, 0.04, 0.1, 100, {
      size: 128,
    }).texture;
    scene.environment = environment;
    invalidate();
    return () => {
      scene.environment = null;
      environment.dispose();
      generator.dispose();
      // Older versions of three have no dispose on the room.
      (room as { dispose?: () => void }).dispose?.();
    };
  }, [gl, scene, invalidate]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new color is a new frame to draw.
  useEffect(() => {
    invalidate();
  }, [groundColor, invalidate]);

  return (
    <>
      <hemisphereLight
        color={0xffffff}
        groundColor={groundColor}
        intensity={0.3}
      />
      <directionalLight position={[3, 5, 4]} intensity={0.8} />
    </>
  );
}

// The browser can take the drawing away, such as when the graphics driver
// restarts. three asks for it back. If it doesn't come, `onError` is told.
export function useContextLoss(onError: (error: ModelViewerError) => void) {
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const latest = useLatest(onError);

  useEffect(() => {
    const canvas = gl.domElement;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let gone = false;
    const lost = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (gone) return;
        latest.current(
          new ModelViewerError(
            "context-lost",
            "The browser took the WebGL context away and didn't give it back.",
          ),
        );
      }, lostFor);
    };
    const restored = () => {
      clearTimeout(timer);
      invalidate();
    };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    return () => {
      gone = true;
      clearTimeout(timer);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
    };
  }, [gl, invalidate, latest]);
}
