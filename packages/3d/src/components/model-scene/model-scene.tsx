"use client";

import { Button } from "@nuvui/react/button";
import { Progress } from "@nuvui/react/progress";
import {
  type ComponentType,
  forwardRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { ModelViewerError } from "../../core/error";
import { filesKey } from "../../core/files";
import type { ModelViewerCamera, Vec3 } from "../../core/frame";
import { keyAction, zoomInFactor, zoomOutFactor } from "../../core/keys";
import {
  englishSceneLabels,
  errorText,
  type ModelSceneLabels,
} from "../../core/labels";
import {
  canDrawWebgl,
  readTheme,
  type SceneTheme,
  sameTheme,
} from "../../core/theme";
import type { ModelDecoders, ModelInfo, ModelSource } from "../../core/types";
import { cx } from "../../utils/cx";
import { Icon } from "../../utils/icon";
import { assignRef } from "../../utils/ref";
import type { PlacedModel, SceneApi, SceneProps } from "./scene";
import type { ModelSceneHandle, ModelSceneModel } from "./types";

export interface ModelSceneOwnProps {
  /** The models, and where each one stands. */
  models: readonly ModelSceneModel[];
  /**
   * What the scene is, such as "Reading corner". It's the scene's name,
   * read in place of the drawing.
   */
  label: string;
  /** A longer description of the scene, read after its name. */
  description?: string;
  /**
   * The address of a picture of the scene, shown while it loads, and in
   * its place when it can't be drawn.
   */
  poster?: string;
  /**
   * Where the camera starts, round every model together. Changing it moves
   * the camera there.
   */
  camera?: ModelViewerCamera;
  /** The decoders for compressed glTF, for every model in the scene. */
  decoders?: ModelDecoders;
  /** The id of the model that's picked, when you keep it. `null` is none. */
  selected?: string | null;
  /** The model picked to begin with, when the scene keeps it. */
  defaultSelected?: string | null;
  /** Called when a model is picked, with its id, or `null` when none is. */
  onSelectedChange?: (id: string | null) => void;
  /**
   * Whether the view can be turned and zoomed, by pointer, finger, keys
   * and buttons. The models can still be picked.
   * @default true
   */
  interactive?: boolean;
  /**
   * The buttons to zoom and to go back to the first view.
   * @default true
   */
  controls?: boolean;
  /**
   * Turns the view slowly until it's touched. Not for anyone who asked for
   * less motion, and not while it's out of view or the tab is hidden.
   * @default false
   */
  autoRotate?: boolean;
  /** Called when a model has loaded, with its id and what it's made of. */
  onLoad?: (id: string, info: ModelInfo) => void;
  /**
   * Called when a model can't be shown, with why and its id, or with no id
   * when the scene can't be drawn at all.
   */
  onError?: (error: ModelViewerError, id?: string) => void;
  /** The scene's own words, for another language. */
  labels?: Partial<ModelSceneLabels>;
  /** Given the scene's handle, to show a model or reset the view from outside it. */
  handleRef?: Ref<ModelSceneHandle>;
  /**
   * react-three-fiber elements, drawn in the scene in its units, such as a
   * floor under the models.
   */
  children?: ReactNode;
}

export interface ModelSceneProps
  extends ModelSceneOwnProps,
    Omit<HTMLAttributes<HTMLDivElement>, keyof ModelSceneOwnProps> {}

type Status =
  | { kind: "loading"; progress: number | null }
  | { kind: "ready" }
  | { kind: "error"; error: ModelViewerError };

const sourceOf = (src: ModelSceneModel["src"]): ModelSource => {
  if (typeof src === "string") return { kind: "url", url: src };
  if (Array.isArray(src)) return { kind: "files", files: src };
  if (typeof URL !== "undefined" && src instanceof URL) {
    return { kind: "url", url: src.href };
  }
  return { kind: "files", files: [src as File] };
};

const keyOf = (source: ModelSource) =>
  source.kind === "url"
    ? `url:${source.url}`
    : `files:${filesKey(source.files)}`;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

const vectorOf = (value: readonly number[] | undefined, fallback: number) =>
  [
    value?.[0] ?? fallback,
    value?.[1] ?? fallback,
    value?.[2] ?? fallback,
  ] as Vec3;

function placedOf(model: ModelSceneModel): PlacedModel {
  const source = sourceOf(model.src);
  const [rx, ry, rz] = vectorOf(model.rotation, 0);
  return {
    id: model.id,
    source,
    sourceKey: keyOf(source),
    format: model.format,
    position: vectorOf(model.position, 0),
    rotation: [toRadians(rx), toRadians(ry), toRadians(rz)],
    scale:
      typeof model.scale === "number"
        ? [model.scale, model.scale, model.scale]
        : vectorOf(model.scale, 1),
  };
}

export const ModelScene = forwardRef<HTMLDivElement, ModelSceneProps>(
  (
    {
      models,
      label,
      description,
      poster,
      camera,
      decoders,
      selected: selectedProp,
      defaultSelected = null,
      onSelectedChange,
      interactive = true,
      controls = true,
      autoRotate = false,
      onLoad,
      onError,
      labels: given,
      handleRef,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const labels = { ...englishSceneLabels, ...given };
    const root = useRef<HTMLDivElement | null>(null);
    const stage = useRef<HTMLDivElement>(null);
    const buttons = useRef<HTMLFieldSetElement>(null);
    const tags = useRef(new Map<string, HTMLElement>());
    const descriptionId = useId();
    const keysId = useId();
    const tagKeysId = useId();
    const tagId = useId();
    const [Scene, setScene] = useState<ComponentType<SceneProps> | null>(null);
    const [failure, setFailure] = useState<ModelViewerError | null>(null);
    const [statuses, setStatuses] = useState<ReadonlyMap<string, Status>>(
      () => new Map(),
    );
    const [api, setApi] = useState<SceneApi | null>(null);
    const [room, setRoom] = useState({ in: true, out: true });
    const [theme, setTheme] = useState<SceneTheme | null>(null);
    const [touched, setTouched] = useState(false);
    const [reduced, setReduced] = useState(false);
    const [seen, setSeen] = useState(true);
    const [own, setOwn] = useState<string | null>(defaultSelected);
    const selected = selectedProp === undefined ? own : selectedProp;
    // The tag with the list's Tab stop: the picked one, or the first.
    const [active, setActive] = useState<string | null>(null);

    const placed = useMemo(() => models.map(placedOf), [models]);
    const decodersKey = `${decoders?.meshopt ? "meshopt" : ""}|${decoders?.ktx2 ?? ""}`;
    const cameraKey = camera
      ? `${camera.azimuth}|${camera.elevation}|${camera.distance}`
      : "";
    const handlers = useRef({ onLoad, onError, onSelectedChange });
    handlers.current = { onLoad, onError, onSelectedChange };

    const setRefs = useCallback(
      (node: HTMLDivElement | null) => {
        root.current = node;
        assignRef(ref, node);
      },
      [ref],
    );

    const fail = useCallback((error: ModelViewerError) => {
      setFailure(error);
      handlers.current.onError?.(error);
    }, []);

    const select = useCallback(
      (id: string | null) => {
        if (selectedProp === undefined) setOwn(id);
        handlers.current.onSelectedChange?.(id);
      },
      [selectedProp],
    );

    // Nothing touches WebGL until the scene is near the screen. Once
    // near, it stays.
    const [near, setNear] = useState(false);
    useEffect(() => {
      const element = root.current;
      if (!element) return;
      if (typeof IntersectionObserver === "undefined") {
        setNear(true);
        return;
      }
      const views = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          setNear(true);
          views.disconnect();
        },
        { rootMargin: "200px" },
      );
      views.observe(element);
      return () => views.disconnect();
    }, []);

    // three and react-three-fiber come with the scene, here.
    useEffect(() => {
      if (!near) return;
      if (!canDrawWebgl()) {
        fail(new ModelViewerError("webgl", "This browser can't draw WebGL."));
        return;
      }
      let gone = false;
      import("./scene")
        .then((module) => {
          if (!gone) setScene(() => module.Scene);
        })
        .catch((cause: unknown) => {
          if (gone) return;
          fail(
            new ModelViewerError("network", "The scene couldn't be loaded.", {
              cause,
            }),
          );
        });
      return () => {
        gone = true;
      };
    }, [fail, near]);

    // The theme's colors, read again when a class or attribute changes on
    // the page or around the scene, or the system's scheme does.
    useEffect(() => {
      const element = root.current;
      if (!element) return;
      const read = () =>
        setTheme((was) => {
          const now = readTheme(element, "model-scene");
          return was && sameTheme(was, now) ? was : now;
        });
      read();
      let frame = 0;
      const later = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(read);
      };
      const changes = new MutationObserver((records) => {
        if (records.some((record) => record.target.contains(element))) {
          later();
        }
      });
      changes.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class", "style", "data-theme", "data-mode"],
        subtree: true,
      });
      const scheme = matchMedia("(prefers-color-scheme: dark)");
      scheme.addEventListener("change", later);
      return () => {
        cancelAnimationFrame(frame);
        changes.disconnect();
        scheme.removeEventListener("change", later);
      };
    }, []);

    // Less motion asked for: no turning by itself, and a jump to a model
    // and not a glide.
    useEffect(() => {
      const query = matchMedia("(prefers-reduced-motion: reduce)");
      const update = () => setReduced(query.matches);
      update();
      query.addEventListener("change", update);
      return () => query.removeEventListener("change", update);
    }, []);

    // Turning by itself waits for the scene to be seen, and stops for a
    // hidden tab.
    useEffect(() => {
      const element = root.current;
      if (!autoRotate || !element) return;
      let inView = true;
      const update = () =>
        setSeen(inView && document.visibilityState === "visible");
      const views = new IntersectionObserver((entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        update();
      });
      views.observe(element);
      document.addEventListener("visibilitychange", update);
      update();
      return () => {
        views.disconnect();
        document.removeEventListener("visibilitychange", update);
      };
    }, [autoRotate]);

    useEffect(() => {
      if (autoRotate) setTouched(false);
    }, [autoRotate]);

    // The wheel zooms only while the scene has the focus. Otherwise it's
    // stopped on its way to the canvas and scrolls the page past.
    useEffect(() => {
      const element = stage.current;
      if (!element) return;
      const wheel = (event: WheelEvent) => {
        if (!element.contains(document.activeElement)) event.stopPropagation();
      };
      element.addEventListener("wheel", wheel, { capture: true });
      return () =>
        element.removeEventListener("wheel", wheel, { capture: true });
    }, []);

    // A model that's no longer in the list has no status.
    const ids = models.map((model) => model.id).join("\n");
    // biome-ignore lint/correctness/useExhaustiveDependencies: ids stands for the models' ids.
    useEffect(() => {
      const kept = new Set(models.map((model) => model.id));
      setStatuses((was) => {
        if ([...was.keys()].every((id) => kept.has(id))) return was;
        return new Map([...was].filter(([id]) => kept.has(id)));
      });
    }, [ids]);

    const setStatus = useCallback((id: string, status: Status) => {
      setStatuses((was) => {
        const now = was.get(id);
        if (
          now?.kind === status.kind &&
          (now.kind !== "loading" ||
            now.progress === (status as { progress: number | null }).progress)
        ) {
          return was;
        }
        return new Map(was).set(id, status);
      });
    }, []);

    const touch = useCallback(() => setTouched(true), []);

    useImperativeHandle(
      handleRef,
      () => ({
        show: (id: string) => {
          touch();
          api?.show(id);
        },
        reset: () => {
          touch();
          api?.reset();
        },
      }),
      [api, touch],
    );

    const statusOf = (id: string): Status =>
      statuses.get(id) ?? { kind: "loading", progress: null };
    const all = models.map((model) => statusOf(model.id));
    const settled =
      Scene !== null && all.every((status) => status.kind !== "loading");
    const loaded = models
      .filter((model) => statusOf(model.id).kind === "ready")
      .map((model) => model.id);
    const anyShown = loaded.length > 0;
    const firstError = all.find(
      (status): status is Extract<Status, { kind: "error" }> =>
        status.kind === "error",
    )?.error;
    const phase = failure
      ? "error"
      : !settled
        ? "loading"
        : anyShown
          ? "ready"
          : "error";
    // When no model can be shown, it's said why with the first model's error.
    const said = failure ?? (phase === "error" ? firstError : undefined);
    const progresses = all.map((status) =>
      status.kind === "loading" ? status.progress : 1,
    );
    const progress = progresses.some((value) => value === null)
      ? null
      : progresses.reduce<number>((sum, value) => sum + (value ?? 0), 0) /
        Math.max(progresses.length, 1);

    const ready = phase === "ready" && api !== null;
    const rotating = autoRotate && !touched && !reduced && seen && ready;
    const describedBy = [
      description ? descriptionId : null,
      interactive ? keysId : null,
    ]
      .filter(Boolean)
      .join(" ");

    const tabStop = active ?? selected ?? models[0]?.id ?? null;
    const focusTag = (id: string) => {
      setActive(id);
      tags.current.get(id)?.focus({ preventScroll: true });
    };
    const pick = (id: string) => {
      if (statusOf(id).kind !== "ready") return;
      select(id);
      touch();
      api?.show(id);
    };

    const onStageKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      if (!api) return;
      const action = keyAction(
        event.key,
        event.shiftKey,
        event.ctrlKey || event.metaKey || event.altKey,
      );
      if (!action) return;
      event.preventDefault();
      touch();
      if (action.type === "turn") api.turn(action.right, action.up);
      else if (action.type === "zoom") api.zoom(action.factor);
      else api.reset();
    };

    // The tags are a listbox: the arrows go along it in the models' order,
    // whichever way they point, since the tags stand where their models
    // do and not in a line.
    const onTagsKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      // The tag the key was pressed on, which is where the focus is now,
      // even before the state from the last key is drawn.
      const on =
        (event.target as HTMLElement).closest<HTMLElement>("[data-model]")
          ?.dataset.model ?? tabStop;
      const at = models.findIndex((model) => model.id === on);
      const go = (index: number) => {
        const model = models[index];
        if (model) focusTag(model.id);
      };
      switch (event.key) {
        case "ArrowRight":
        case "ArrowDown":
          go(Math.min(at + 1, models.length - 1));
          break;
        case "ArrowLeft":
        case "ArrowUp":
          go(Math.max(at - 1, 0));
          break;
        case "Home":
          go(0);
          break;
        case "End":
          go(models.length - 1);
          break;
        case "Enter":
        case " ":
          if (on) pick(on);
          break;
        case "Escape":
          if (selected === null) return;
          select(null);
          break;
        default:
          return;
      }
      event.preventDefault();
    };

    const sceneTheme = theme;
    return (
      <div
        ref={setRefs}
        data-state={phase}
        {...props}
        className={cx("nuv-model-scene", className)}
      >
        {/* It takes the focus: the keys turn the view while it has it. */}
        <div
          ref={stage}
          className="nuv-model-scene__stage"
          role="img"
          aria-label={label}
          aria-roledescription={labels.roleDescription}
          aria-describedby={describedBy || undefined}
          aria-busy={phase === "loading" || undefined}
          tabIndex={interactive ? 0 : undefined}
          onKeyDown={interactive ? onStageKeyDown : undefined}
          onFocus={interactive ? touch : undefined}
          // three's controls stop the browser giving the focus on a
          // press, so it's given here.
          onPointerDown={
            interactive
              ? () => stage.current?.focus({ preventScroll: true })
              : undefined
          }
        >
          {poster && phase !== "ready" && (
            <img className="nuv-model-scene__poster" src={poster} alt="" />
          )}
          {Scene && sceneTheme && !failure && (
            <Scene
              models={placed}
              decoders={decoders ?? {}}
              decodersKey={decodersKey}
              camera={camera}
              cameraKey={cameraKey}
              theme={sceneTheme}
              interactive={interactive}
              rotating={rotating}
              still={reduced}
              settled={settled}
              loaded={loaded}
              selected={selected}
              tags={tags}
              tagsKey={ids}
              buttons={buttons}
              onApi={setApi}
              onModelStart={(id) =>
                setStatus(id, { kind: "loading", progress: null })
              }
              onModelProgress={(id, fraction) =>
                setStatus(id, { kind: "loading", progress: fraction })
              }
              onModelLoad={(id, info) => {
                setStatus(id, { kind: "ready" });
                handlers.current.onLoad?.(id, info);
              }}
              onModelError={(id, error) => {
                setStatus(id, { kind: "error", error });
                handlers.current.onError?.(error, id);
              }}
              onError={fail}
              onZoomRoom={setRoom}
              onInteract={touch}
              onPick={(id) => {
                select(id);
                setActive(id);
              }}
            >
              {children}
            </Scene>
          )}
        </div>
        {description && (
          <p id={descriptionId} className="nuv-model-scene__hidden">
            {description}
          </p>
        )}
        {interactive && (
          <p id={keysId} className="nuv-model-scene__hidden">
            {labels.keys}
          </p>
        )}
        <p id={tagKeysId} className="nuv-model-scene__hidden">
          {labels.tagKeys}
        </p>
        <div
          role="listbox"
          aria-label={labels.models}
          aria-describedby={tagKeysId}
          className="nuv-model-scene__tags"
          onKeyDown={onTagsKeyDown}
        >
          {models.map((model, index) => {
            const status = statusOf(model.id);
            const unavailable = status.kind === "error";
            const isSelected = model.id === selected;
            return (
              // biome-ignore lint/a11y/useKeyWithClickEvents: the listbox takes the keys for every tag in it.
              <div
                key={model.id}
                ref={(node) => {
                  if (node) tags.current.set(model.id, node);
                  else tags.current.delete(model.id);
                }}
                id={`${tagId}-${index}`}
                role="option"
                // Named in one piece, as words read out of hidden spans
                // are spaced differently from one browser to the next.
                aria-label={[
                  model.label,
                  model.description,
                  unavailable ? labels.unavailable : undefined,
                ]
                  .filter(Boolean)
                  .join(", ")}
                aria-selected={isSelected}
                aria-disabled={unavailable || undefined}
                tabIndex={model.id === tabStop ? 0 : -1}
                data-model={model.id}
                data-unavailable={unavailable ? "" : undefined}
                className="nuv-model-scene__tag"
                onFocus={() => setActive(model.id)}
                onClick={() => {
                  setActive(model.id);
                  pick(model.id);
                }}
              >
                <span className="nuv-model-scene__tag-name">{model.label}</span>
              </div>
            );
          })}
        </div>
        {phase === "loading" && (
          <div className="nuv-model-scene__loading">
            <p className="nuv-model-scene__note" role="status">
              {labels.loading}
            </p>
            <Progress
              size="sm"
              aria-label={labels.loading}
              value={progress === null ? null : Math.round(progress * 100)}
              getValueLabel={(value) => labels.progress(value)}
            />
          </div>
        )}
        {phase === "error" && said && (
          <p
            className={cx(
              "nuv-model-scene__error",
              poster && "nuv-model-scene__error--over",
            )}
            role="alert"
          >
            {errorText(labels, said.code, said.files)}
          </p>
        )}
        {interactive && controls && (
          <fieldset
            ref={buttons}
            className="nuv-model-scene__controls"
            aria-label={labels.controls}
          >
            <Button
              intent="secondary"
              size="sm"
              className="nuv-model-scene__control"
              aria-label={labels.zoomIn}
              disabled={!ready || !room.in}
              onClick={() => {
                touch();
                api?.zoom(zoomInFactor);
              }}
            >
              <Icon>
                <path d="M8 3.5v9M3.5 8h9" />
              </Icon>
            </Button>
            <Button
              intent="secondary"
              size="sm"
              className="nuv-model-scene__control"
              aria-label={labels.zoomOut}
              disabled={!ready || !room.out}
              onClick={() => {
                touch();
                api?.zoom(zoomOutFactor);
              }}
            >
              <Icon>
                <path d="M3.5 8h9" />
              </Icon>
            </Button>
            <Button
              intent="secondary"
              size="sm"
              className="nuv-model-scene__control"
              aria-label={labels.reset}
              disabled={!ready}
              onClick={() => {
                touch();
                api?.reset();
              }}
            >
              <Icon>
                <path d="M3 8a5 5 0 1 0 1.5-3.5" />
                <path d="M3 2.5v3h3" />
              </Icon>
            </Button>
          </fieldset>
        )}
      </div>
    );
  },
);
ModelScene.displayName = "ModelScene";
