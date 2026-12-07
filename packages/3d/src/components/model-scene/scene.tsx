"use client";

import {
  Canvas,
  type ThreeEvent,
  useFrame,
  useThree,
} from "@react-three/fiber";
import {
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Box3,
  Box3Helper,
  type Group,
  type PerspectiveCamera,
  Vector3,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { ModelViewerError } from "../../core/error";
import type { ModelFormat } from "../../core/format";
import {
  type Box,
  frameOf,
  type ModelViewerCamera,
  type Orbit,
  orbitAt,
  positionOf,
  turned,
  unionOf,
  type Vec3,
  zoomed,
  zoomRoom,
} from "../../core/frame";
import type { SceneTheme } from "../../core/theme";
import type { ModelDecoders, ModelInfo, ModelSource } from "../../core/types";
import {
  colorOf,
  fov,
  Lights,
  rotation,
  toError,
  useContextLoss,
  useLatest,
} from "../../three/scene-parts";
import { type LoadedModel, loadModel } from "../model-viewer/load";

/** What the scene's buttons, keys, tags and handle do to the view. */
export interface SceneApi {
  turn(right: number, up: number): void;
  zoom(factor: number): void;
  reset(): void;
  show(id: string): void;
}

/** A model as the scene draws it: its source read, its place in radians. */
export interface PlacedModel {
  id: string;
  source: ModelSource;
  /** Changes when the source does. */
  sourceKey: string;
  format: ModelFormat | undefined;
  position: Vec3;
  /** Radians round x, y and z. */
  rotation: Vec3;
  scale: Vec3;
}

export interface SceneProps {
  models: PlacedModel[];
  decoders: ModelDecoders;
  decodersKey: string;
  camera: ModelViewerCamera | undefined;
  cameraKey: string;
  theme: SceneTheme;
  interactive: boolean;
  /** Turning by itself, now. */
  rotating: boolean;
  /** Moving the view to a model is a jump, and not a glide. */
  still: boolean;
  /** Every model has loaded or failed, so the view can be framed. */
  settled: boolean;
  /** The models that have loaded, whose place the view is framed by. */
  loaded: readonly string[];
  selected: string | null;
  /** The tags, by model, which the scene places over their models. */
  tags: RefObject<Map<string, HTMLElement>>;
  /** Changes when a tag is added or taken away. */
  tagsKey: string;
  /** The buttons over the scene, which a tag is kept out from under. */
  buttons: RefObject<HTMLElement | null>;
  onApi: (api: SceneApi | null) => void;
  onModelStart: (id: string) => void;
  onModelProgress: (id: string, fraction: number | null) => void;
  onModelLoad: (id: string, info: ModelInfo) => void;
  onModelError: (id: string, error: ModelViewerError) => void;
  /** The whole scene can't be drawn. */
  onError: (error: ModelViewerError) => void;
  onZoomRoom: (room: { in: boolean; out: boolean }) => void;
  /** The view was turned or zoomed by a pointer or a finger. */
  onInteract: () => void;
  /** A model was pressed in the drawing. */
  onPick: (id: string) => void;
  children?: ReactNode;
}

// How far a pointer can move between down and up and still be a press on
// a model, in pixels. Further, it was a drag to turn the view.
const pressSlop = 4;
// How long the view takes to glide to a model, in seconds.
const glideFor = 0.45;
// The room under a tag, between it and the top of its model, in pixels.
const tagLift = 6;
// The room between a tag moved out from under the buttons and the buttons.
const tagClear = 4;

const boxOf = (box: Box3): Box => ({
  min: box.min.toArray() as Vec3,
  max: box.max.toArray() as Vec3,
});

const sameBox = (one: Box | undefined, other: Box | undefined) =>
  one?.min.join() === other?.min.join() &&
  one?.max.join() === other?.max.join();

/** One model, loaded on its own, and let go of when its source changes. */
function SceneModel({
  model,
  decoders,
  decodersKey,
  theme,
  onStart,
  onProgress,
  onLoad,
  onError,
  onBox,
  onPick,
}: {
  model: PlacedModel;
  decoders: ModelDecoders;
  decodersKey: string;
  theme: SceneTheme;
  onStart: (id: string) => void;
  onProgress: (id: string, fraction: number | null) => void;
  onLoad: (id: string, info: ModelInfo) => void;
  onError: (id: string, error: ModelViewerError) => void;
  onBox: (id: string, box: Box | null) => void;
  onPick: (id: string, event: ThreeEvent<MouseEvent>) => void;
}) {
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const group = useRef<Group>(null);
  const [loaded, setLoaded] = useState<LoadedModel | null>(null);
  const latest = useLatest({
    model,
    decoders,
    theme,
    onStart,
    onProgress,
    onLoad,
    onError,
    onBox,
  });
  const { id } = model;

  // biome-ignore lint/correctness/useExhaustiveDependencies: the keys stand for what's in latest.
  useEffect(() => {
    const abort = new AbortController();
    const { signal } = abort;
    let done: LoadedModel | undefined;
    const now = latest.current;
    setLoaded(null);
    now.onStart(id);
    loadModel({
      source: now.model.source,
      format: now.model.format,
      decoders: now.decoders,
      renderer: gl,
      color: now.theme.model,
      signal,
      onProgress: (fraction) => {
        if (!signal.aborted) latest.current.onProgress(id, fraction);
      },
    })
      .then((model) => {
        if (signal.aborted) {
          model.dispose();
          return;
        }
        done = model;
        setLoaded(model);
        latest.current.onLoad(id, model.info);
      })
      .catch((error: unknown) => {
        if (!signal.aborted) latest.current.onError(id, toError(error));
      });
    return () => {
      abort.abort();
      done?.dispose();
      latest.current.onBox(id, null);
    };
  }, [gl, id, model.sourceKey, model.format, decodersKey, latest]);

  // Where it is in the scene, measured again when it's moved.
  const placeKey = `${model.position}|${model.rotation}|${model.scale}`;
  // biome-ignore lint/correctness/useExhaustiveDependencies: placeKey stands for where it's put.
  useLayoutEffect(() => {
    const node = group.current;
    if (!loaded || !node) return;
    node.updateWorldMatrix(true, true);
    const box = new Box3().setFromObject(node);
    latest.current.onBox(id, box.isEmpty() ? null : boxOf(box));
    invalidate();
  }, [loaded, placeKey, id, invalidate, latest]);

  // An STL's color is the theme's.
  useEffect(() => {
    if (!loaded?.plain) return;
    loaded.plain.color.copy(colorOf(theme.model));
    invalidate();
  }, [loaded, theme.model, invalidate]);

  if (!loaded) return null;
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: a group is drawn in the scene, not an element on the page. Its tag is what the keys reach.
    <group
      ref={group}
      position={model.position}
      rotation={model.rotation}
      scale={model.scale}
      onClick={(event) => onPick(id, event)}
    >
      <primitive object={loaded.object} />
    </group>
  );
}

/** A frame round the model that's picked, in the theme's outline color. */
function Outline({ box, color }: { box: Box; color: SceneTheme["outline"] }) {
  const invalidate = useThree((state) => state.invalidate);
  const helper = useMemo(
    () =>
      new Box3Helper(
        new Box3(new Vector3(...box.min), new Vector3(...box.max)),
        colorOf(color),
      ),
    [box, color],
  );
  useEffect(() => {
    invalidate();
    return () => {
      helper.dispose();
      invalidate();
    };
  }, [helper, invalidate]);
  return <primitive object={helper} />;
}

interface Framing {
  /** The middle of every model together, where the view starts. */
  target: Vec3;
  start: Orbit;
  minRadius: number;
  maxRadius: number;
  near: number;
  far: number;
}

interface Glide {
  fromTarget: Vec3;
  toTarget: Vec3;
  fromRadius: number;
  toRadius: number;
  elapsed: number;
}

const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (from: number, to: number, t: number) => from + (to - from) * t;
const minus = (a: Vec3, b: Vec3): Vec3 => [
  a[0] - b[0],
  a[1] - b[1],
  a[2] - b[2],
];
const plus = (a: Vec3, b: Vec3): Vec3 => [
  a[0] + b[0],
  a[1] + b[1],
  a[2] + b[2],
];

function Stage({
  models,
  decoders,
  decodersKey,
  camera: cameraProp,
  cameraKey,
  theme,
  interactive,
  rotating,
  still,
  settled,
  loaded,
  selected,
  tags,
  tagsKey,
  buttons,
  onApi,
  onModelStart,
  onModelProgress,
  onModelLoad,
  onModelError,
  onError,
  onZoomRoom,
  onInteract,
  onPick,
  children,
}: SceneProps) {
  const gl = useThree((state) => state.gl);
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const controls = useRef<OrbitControls | null>(null);
  const [boxes, setBoxes] = useState<ReadonlyMap<string, Box>>(new Map());
  const [framing, setFraming] = useState<Framing | null>(null);
  const target = useRef<Vec3>([0, 0, 0]);
  const glide = useRef<Glide | null>(null);
  const latest = useLatest({
    boxes,
    cameraProp,
    size,
    still,
    onApi,
    onZoomRoom,
    onInteract,
    onPick,
  });

  const onBox = useMemo(
    () => (id: string, box: Box | null) =>
      setBoxes((was) => {
        if (box ? sameBox(was.get(id), box) : !was.has(id)) return was;
        const next = new Map(was);
        if (box) next.set(id, box);
        else next.delete(id);
        return next;
      }),
    [],
  );

  // Where the camera is round the point it looks at.
  const orbitNow = () =>
    orbitAt(minus(camera.position.toArray() as Vec3, target.current));

  const place = (at: Vec3, orbit: Orbit, room: Framing) => {
    target.current = at;
    camera.position.set(...plus(at, positionOf(orbit)));
    camera.lookAt(...at);
    const orbitControls = controls.current;
    if (orbitControls) {
      orbitControls.target.set(...at);
      orbitControls.update();
    }
    latest.current.onZoomRoom(zoomRoom(orbit.radius, room));
    invalidate();
  };

  // Every model that loaded has been measured where it stands. A model says
  // it's loaded a moment before it's drawn and measured.
  const placed =
    settled && loaded.length > 0 && loaded.every((id) => boxes.has(id));
  // The camera prop the view was last framed for.
  const framedFor = useRef<string | null>(null);

  // Framed once every model has loaded or failed, round all of them, and
  // again for a new camera prop. A model that's added later, or moved,
  // leaves the view where the person has turned it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: cameraKey stands for the camera prop.
  useLayoutEffect(() => {
    if (!placed || framedFor.current === cameraKey) return;
    framedFor.current = cameraKey;
    const all = [...latest.current.boxes.values()];
    const whole = unionOf(all);
    if (!whole) return;
    const { width, height } = latest.current.size;
    const aspect = width > 0 && height > 0 ? width / height : 1;
    const frame = frameOf(whole, fov, aspect, latest.current.cameraProp);
    // As near as the smallest model needs, so each can be looked at close.
    const smallest = Math.min(
      ...all.map((box) => frameOf(box, fov, aspect).minRadius),
    );
    const next: Framing = {
      target: frame.center,
      start: frame.start,
      minRadius: Math.min(frame.minRadius, smallest),
      maxRadius: frame.maxRadius,
      near: Math.max(Math.min(frame.near, smallest / 50), 1e-4),
      far: frame.far,
    };
    camera.fov = fov;
    camera.near = next.near;
    camera.far = next.far;
    camera.updateProjectionMatrix();
    const orbitControls = controls.current;
    if (orbitControls) {
      orbitControls.minDistance = next.minRadius;
      orbitControls.maxDistance = next.maxRadius;
    }
    glide.current = null;
    place(next.target, next.start, next);
    setFraming(next);
  }, [placed, cameraKey, camera, invalidate, latest]);

  // Drag to turn round the point the view looks at, and pinch or the
  // wheel to zoom. Panning is off. The wheel is only let through while the
  // scene has the focus: see the component.
  useEffect(() => {
    const orbitControls = new OrbitControls(camera, gl.domElement);
    orbitControls.enablePan = false;
    orbitControls.enableDamping = false;
    orbitControls.rotateSpeed = 0.8;
    orbitControls.target.set(...target.current);
    const changed = () => {
      invalidate();
      latest.current.onZoomRoom(
        zoomRoom(
          orbitAt(minus(camera.position.toArray() as Vec3, target.current))
            .radius,
          {
            minRadius: orbitControls.minDistance,
            maxRadius: orbitControls.maxDistance,
          },
        ),
      );
    };
    const started = () => {
      glide.current = null;
      latest.current.onInteract();
    };
    orbitControls.addEventListener("change", changed);
    orbitControls.addEventListener("start", started);
    controls.current = orbitControls;
    return () => {
      orbitControls.removeEventListener("change", changed);
      orbitControls.removeEventListener("start", started);
      orbitControls.dispose();
      controls.current = null;
    };
  }, [camera, gl, invalidate, latest]);

  useEffect(() => {
    if (controls.current) controls.current.enabled = interactive;
  }, [interactive]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: place and orbitNow read refs and the framing given.
  useEffect(() => {
    if (!framing) {
      latest.current.onApi(null);
      return;
    }
    const jump = (orbit: Orbit) => {
      glide.current = null;
      place(target.current, orbit, framing);
    };
    latest.current.onApi({
      turn: (right, up) => jump(turned(orbitNow(), right, up)),
      zoom: (factor) => jump(zoomed(orbitNow(), factor, framing)),
      reset: () => {
        glide.current = null;
        place(framing.target, framing.start, framing);
      },
      show: (id) => {
        const box = latest.current.boxes.get(id);
        if (!box) return;
        const { width, height } = latest.current.size;
        const aspect = width > 0 && height > 0 ? width / height : 1;
        const fit = frameOf(box, fov, aspect);
        const now = orbitNow();
        const radius = Math.min(
          Math.max(fit.fit, framing.minRadius),
          framing.maxRadius,
        );
        if (latest.current.still) {
          glide.current = null;
          place(fit.center, { ...now, radius }, framing);
          return;
        }
        glide.current = {
          fromTarget: target.current,
          toTarget: fit.center,
          fromRadius: now.radius,
          toRadius: radius,
          elapsed: 0,
        };
        invalidate();
      },
    });
    return () => latest.current.onApi(null);
  }, [framing, camera, invalidate, latest]);

  // A frame is drawn only when something changes, or while the view turns
  // by itself or glides to a model.
  useEffect(() => {
    if (rotating && framing) invalidate();
  }, [rotating, framing, invalidate]);

  // The tags follow their models: a new tag, a moved model or a new size
  // of scene is a frame to draw, which places them.
  // biome-ignore lint/correctness/useExhaustiveDependencies: each is a reason to place the tags again.
  useEffect(() => {
    invalidate();
  }, [tagsKey, boxes, size, selected, invalidate]);

  const projected = useMemo(() => new Vector3(), []);
  useFrame((_, delta) => {
    const step = Math.min(delta, 0.1);
    const moving = glide.current;
    if (moving && framing) {
      moving.elapsed = Math.min(moving.elapsed + step, glideFor);
      const t = ease(moving.elapsed / glideFor);
      const at: Vec3 = [
        mix(moving.fromTarget[0], moving.toTarget[0], t),
        mix(moving.fromTarget[1], moving.toTarget[1], t),
        mix(moving.fromTarget[2], moving.toTarget[2], t),
      ];
      const now = orbitNow();
      place(
        at,
        { ...now, radius: mix(moving.fromRadius, moving.toRadius, t) },
        framing,
      );
      if (moving.elapsed >= glideFor) glide.current = null;
    } else if (rotating && framing) {
      place(target.current, turned(orbitNow(), step * rotation, 0), framing);
    }

    // Each tag stands on the top of its model, in the middle, where the
    // camera sees it. Behind the camera or off the edge, it's hidden.
    const { width, height } = size;
    const rtl = getComputedStyle(gl.domElement).direction === "rtl";
    // A tag that isn't placed sits in the scene's corner, where it's seen
    // only while it has the focus.
    const unplace = (tag: HTMLElement) => {
      delete tag.dataset.placed;
      tag.style.transform = "";
    };
    // Where the buttons are, in the scene's pixels. They're drawn over the
    // tags, so a tag under them couldn't be pressed or read.
    const over = buttons.current?.getBoundingClientRect();
    const scene = gl.domElement.getBoundingClientRect();
    const fence =
      over && over.width > 0
        ? {
            left: over.left - scene.left - tagClear,
            right: over.right - scene.left + tagClear,
            top: over.top - scene.top - tagClear,
            bottom: over.bottom - scene.top + tagClear,
          }
        : null;
    for (const [id, tag] of tags.current) {
      const box = boxes.get(id);
      if (!box || !framing) {
        unplace(tag);
        continue;
      }
      projected
        .set(
          (box.min[0] + box.max[0]) / 2,
          box.max[1],
          (box.min[2] + box.max[2]) / 2,
        )
        .project(camera);
      const x = ((projected.x + 1) / 2) * width;
      const y = ((1 - projected.y) / 2) * height;
      const inside =
        projected.z > -1 &&
        projected.z < 1 &&
        x >= 0 &&
        x <= width &&
        y >= 0 &&
        y <= height;
      if (!inside) {
        unplace(tag);
        continue;
      }
      // Under the buttons, it's moved beside them, on the scene's side.
      let at = x;
      if (fence) {
        const half = tag.offsetWidth / 2;
        const bottom = y - tagLift;
        const top = bottom - tag.offsetHeight;
        if (
          bottom > fence.top &&
          top < fence.bottom &&
          at + half > fence.left &&
          at - half < fence.right
        ) {
          at = fence.left > width / 2 ? fence.left - half : fence.right + half;
        }
      }
      // A tag starts at the scene's inline start, which is its right on a
      // page that reads right to left.
      const across = rtl ? at - width : at;
      tag.style.transform = `translate(${across}px, ${y - tagLift}px)`;
      tag.dataset.placed = "";
    }
  });

  useContextLoss(onError);

  const outlined = selected ? boxes.get(selected) : undefined;
  return (
    <>
      {models.map((model) => (
        <SceneModel
          key={model.id}
          model={model}
          decoders={decoders}
          decodersKey={decodersKey}
          theme={theme}
          onStart={onModelStart}
          onProgress={onModelProgress}
          onLoad={onModelLoad}
          onError={onModelError}
          onBox={onBox}
          onPick={(id, event) => {
            // A drag that turned the view ends on a model too, and isn't a
            // press on it.
            if (event.delta > pressSlop) return;
            event.stopPropagation();
            latest.current.onPick(id);
          }}
        />
      ))}
      {outlined && framing && <Outline box={outlined} color={theme.outline} />}
      {children}
    </>
  );
}

/**
 * The drawing, in a canvas of its own. It's loaded with three and
 * react-three-fiber once the scene is in a browser, so neither is in the
 * page until a model is shown.
 */
export function Scene(props: SceneProps) {
  return (
    <Canvas
      className="nuv-model-scene__canvas"
      aria-hidden="true"
      frameloop="demand"
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      camera={{ fov, near: 0.01, far: 100, position: [0, 0, 3] }}
    >
      <Lights ground={props.theme.ground} />
      <Stage {...props} />
    </Canvas>
  );
}
