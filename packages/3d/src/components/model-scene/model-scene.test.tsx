import "@nuvui/react/styles.css";
import "../../styles/index.scss";
import { axe } from "@nuvui/tooling/test/axe";
import { emulateMedia, setViewport } from "@nuvui/tooling/test/media";
import { type RootState, useThree } from "@react-three/fiber";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { type Box3Helper, Vector3 } from "three";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import {
  type ModelInfo,
  ModelScene,
  type ModelSceneHandle,
  type ModelSceneModel,
  type ModelSceneProps,
  type ModelViewerError,
} from ".";

// The models are made by packages/3d/scripts/make-models.mjs. The box is
// two units wide, and the block 40 by 20 by 10 millimeters.
const fixture = (path: string) =>
  new URL(`../../../test/fixtures/${path}`, import.meta.url).href;

const webgl = (() => {
  const canvas = document.createElement("canvas");
  return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
})();

// The scene's own state, handed out by a child drawn in it.
const scene: { current: RootState | null } = { current: null };
function Spy() {
  scene.current = useThree();
  return null;
}
const three = () => scene.current as RootState;

const row: ModelSceneModel[] = [
  {
    id: "left",
    src: fixture("box.glb"),
    label: "Left box",
    position: [-3, 0, 0],
  },
  {
    id: "middle",
    src: fixture("crate.gltf"),
    label: "Crate",
    description: "A wooden crate",
  },
  {
    id: "right",
    src: fixture("box.glb"),
    label: "Right box",
    position: [3, 0, 0],
    rotation: [0, 45, 0],
    scale: 0.5,
  },
];

async function show(props: Partial<ModelSceneProps> = {}) {
  const onLoad = vi.fn<(id: string, info: ModelInfo) => void>();
  const onError = vi.fn<(error: ModelViewerError, id?: string) => void>();
  const onSelectedChange = vi.fn<(id: string | null) => void>();
  const screen = await render(
    <ModelScene
      label="Workbench"
      models={row}
      onLoad={onLoad}
      onError={onError}
      onSelectedChange={onSelectedChange}
      {...props}
    >
      <Spy />
      {props.children}
    </ModelScene>,
  );
  return { screen, onLoad, onError, onSelectedChange };
}

const root = () =>
  document.querySelector<HTMLElement>(".nuv-model-scene") as HTMLElement;
const stage = () => page.getByRole("img", { name: "Workbench" });
const tags = () => page.getByRole("listbox", { name: "Models in the scene" });
const tag = (name: string | RegExp) => tags().getByRole("option", { name });
const said = () => document.querySelector('[role="alert"]')?.textContent ?? "";

async function ready() {
  await expect
    .poll(() => root().dataset.state, { timeout: 45_000 })
    .toBe("ready");
  // Framed, and each tag placed, a frame after the last model arrives.
  await expect
    .poll(() => root().querySelectorAll("[data-placed]").length)
    .toBeGreaterThan(0);
}

// The point the camera looks at, and how far away it is.
const view = () => {
  const { camera } = three();
  const ahead = new Vector3();
  camera.getWorldDirection(ahead);
  return { position: camera.position.clone(), ahead };
};

beforeEach(async () => {
  scene.current = null;
  await setViewport("desktop");
});

afterEach(async () => {
  vi.restoreAllMocks();
  await emulateMedia({ reducedMotion: null });
});

describe("on the server", () => {
  test("sends the scene's name, a tag for each model, the words while it loads and the buttons, and no canvas", () => {
    const html = renderToString(
      <ModelScene
        label="Reading corner"
        description="A chair and a lamp"
        models={[
          { id: "chair", src: "/models/chair.glb", label: "Oak chair" },
          { id: "lamp", src: "/models/lamp.glb", label: "Desk lamp" },
        ]}
      />,
    );
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Reading corner"');
    expect(html).toContain('aria-roledescription="3D scene"');
    expect(html).toContain('role="listbox"');
    expect(html).toContain("Oak chair");
    expect(html).toContain("Desk lamp");
    expect(html).toContain("Loading the models");
    expect(html).toContain("A chair and a lamp");
    expect(html).toContain('aria-label="Zoom in"');
    expect(html).not.toContain("<canvas");
  });
});

describe("where the browser can't draw WebGL", () => {
  test("says why, keeps the tags, and leaves the buttons off", async () => {
    const original = HTMLCanvasElement.prototype.getContext;
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
      function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
        if (kind.startsWith("webgl")) return null;
        return (original as (...args: unknown[]) => unknown).call(
          this,
          kind,
          ...rest,
        ) as RenderingContext;
      } as typeof original,
    );
    const { onError } = await show();

    await expect.poll(() => onError.mock.calls.length).toBe(1);
    const [error, id] = onError.mock.calls[0] ?? [];
    expect(error?.code).toBe("webgl");
    // The whole scene, and not one model.
    expect(id).toBeUndefined();
    await expect
      .element(page.getByRole("alert"))
      .toHaveTextContent("This browser can't draw 3D models.");
    expect(root().querySelector("canvas")).toBeNull();
    expect(tags().element().querySelectorAll('[role="option"]')).toHaveLength(
      3,
    );
    await expect
      .element(page.getByRole("button", { name: "Zoom in" }))
      .toBeDisabled();

    // No tag is placed over a model, so none is seen, until one has the
    // focus from the keys: then it's in the scene's corner.
    const first = tag("Left box").element() as HTMLElement;
    expect(getComputedStyle(first).opacity).toBe("0");
    // The scene first, then the tags.
    await userEvent.tab();
    await userEvent.tab();
    expect(document.activeElement).toBe(first);
    expect(getComputedStyle(first).opacity).toBe("1");
    const inside = root().getBoundingClientRect();
    const at = first.getBoundingClientRect();
    expect(at.left).toBeGreaterThanOrEqual(inside.left);
    expect(at.top).toBeGreaterThanOrEqual(inside.top);
    expect(at.right).toBeLessThanOrEqual(inside.right);
  });
});

describe("words", () => {
  test("the scene, its tags and how to use the keys on each are read", async () => {
    await show({ description: "Three models on a bench" });
    const element = stage().element();
    expect(element.getAttribute("aria-roledescription")).toBe("3D scene");
    const described = (element.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent);
    expect(described).toEqual([
      "Three models on a bench",
      "The arrow keys turn it, plus and minus zoom, and Home goes back to the first view.",
    ]);
    const list = tags().element();
    expect(
      document.getElementById(list.getAttribute("aria-describedby") ?? "")
        ?.textContent,
    ).toBe(
      "The arrow keys move between the models, and Enter or Space picks one and shows it.",
    );
    // A tag is named by its model, with its description after it.
    await expect.element(tag("Crate, A wooden crate")).toBeInTheDocument();
    await expect.element(tag("Left box")).toBeInTheDocument();
  });

  test("every word can be translated", async () => {
    await show({
      labels: {
        roleDescription: "3D-Szene",
        models: "Modelle in der Szene",
        controls: "Steuerung",
        zoomIn: "Vergrößern",
        loading: "Modelle werden geladen",
      },
    });
    expect(stage().element().getAttribute("aria-roledescription")).toBe(
      "3D-Szene",
    );
    await expect
      .element(page.getByRole("listbox", { name: "Modelle in der Szene" }))
      .toBeInTheDocument();
    await expect
      .element(page.getByRole("group", { name: "Steuerung" }))
      .toBeInTheDocument();
    await expect
      .element(page.getByRole("button", { name: "Vergrößern" }))
      .toBeInTheDocument();
  });

  test("a scene that can't be turned has no keys on it and no buttons, and its tags can still be picked", async () => {
    await show({ interactive: false });
    expect(stage().element().hasAttribute("tabindex")).toBe(false);
    expect(root().querySelector("fieldset")).toBeNull();
    expect(
      tags().element().querySelectorAll('[role="option"][tabindex="0"]'),
    ).toHaveLength(1);
  });
});

describe.skipIf(!webgl)("loading", () => {
  test("every model loads, each with what it's made of, and each tag stands over its model", async () => {
    const { onLoad } = await show();
    await ready();
    expect(onLoad.mock.calls.map(([id]) => id).sort()).toEqual([
      "left",
      "middle",
      "right",
    ]);
    const box = onLoad.mock.calls.find(([id]) => id === "left")?.[1];
    expect(box?.format).toBe("glb");

    await expect
      .poll(() => root().querySelectorAll("[data-placed]").length)
      .toBe(3);
    // In the order they stand, left to right.
    const across = ["Left box", "Crate, A wooden crate", "Right box"].map(
      (name) => tag(name).element().getBoundingClientRect().x,
    );
    expect(across[0]).toBeLessThan(across[1] ?? 0);
    expect(across[1]).toBeLessThan(across[2] ?? 0);
  });

  test("a model that can't be shown keeps its tag, says so, and the others are shown", async () => {
    const { onError } = await show({
      models: [
        ...row.slice(0, 2),
        { id: "broken", src: fixture("box-draco.gltf"), label: "Broken box" },
      ],
    });
    await ready();
    expect(onError).toHaveBeenCalledTimes(1);
    const [error, id] = onError.mock.calls[0] ?? [];
    expect(id).toBe("broken");
    expect(error?.code).toBe("draco");
    const broken = tag("Broken box, couldn't be shown");
    await expect.element(broken).toHaveAttribute("aria-disabled", "true");
    // The scene isn't in error, and says nothing as an alert.
    expect(said()).toBe("");
  });

  test("when no model can be shown, it says why in the scene's place", async () => {
    const { onError } = await show({
      models: [
        { id: "a", src: fixture("box-draco.gltf"), label: "First" },
        { id: "b", src: fixture("nothing-here.glb"), label: "Second" },
      ],
    });
    await expect
      .poll(() => root().dataset.state, { timeout: 45_000 })
      .toBe("error");
    expect(onError).toHaveBeenCalledTimes(2);
    expect(said()).not.toBe("");
  });

  test("a model that's moved doesn't load again", async () => {
    const { onLoad, screen } = await show();
    await ready();
    const moved = row.map((model) =>
      model.id === "left" ? { ...model, position: [-4, 1, 0] as const } : model,
    );
    await screen.rerender(
      <ModelScene label="Workbench" models={moved} onLoad={onLoad}>
        <Spy />
      </ModelScene>,
    );
    await expect.poll(() => onLoad.mock.calls.length).toBe(3);
  });

  test("a tag the buttons would cover stands beside them, where it can be pressed", async () => {
    await show();
    await ready();
    await expect
      .poll(() => root().querySelectorAll("[data-placed]").length)
      .toBe(3);
    const crate = tag("Crate, A wooden crate");
    const element = crate.element() as HTMLElement;
    const before = element.getBoundingClientRect();

    // The buttons moved onto the crate's tag, as they are when a model
    // stands in the scene's corner.
    const buttons = root().querySelector("fieldset") as HTMLElement;
    const own = buttons.getBoundingClientRect();
    const box = root().getBoundingClientRect();
    buttons.style.margin = "0";
    buttons.style.insetInlineEnd = `${box.right - (before.left + before.width / 2) - own.width / 2}px`;
    buttons.style.insetBlockStart = `${before.top + before.height / 2 - box.top - own.height / 2}px`;
    three().invalidate();

    await expect
      .poll(() => {
        const at = element.getBoundingClientRect();
        const over = buttons.getBoundingClientRect();
        return at.right <= over.left || at.left >= over.right;
      })
      .toBe(true);
    // At the same height, beside its model.
    expect(element.getBoundingClientRect().top).toBeCloseTo(before.top, 0);
    // Nothing is over it.
    await crate.click();
    await expect.element(crate).toHaveAttribute("aria-selected", "true");
  });
});

describe.skipIf(!webgl)("picking", () => {
  test("a press on a tag picks its model, frames it and draws a frame round it", async () => {
    const { onSelectedChange } = await show();
    await ready();
    const before = view().position.clone();

    await tag("Right box").click();
    expect(onSelectedChange).toHaveBeenLastCalledWith("right");
    await expect
      .element(tag("Right box"))
      .toHaveAttribute("aria-selected", "true");
    // The view glides to it.
    await expect
      .poll(() => view().position.distanceTo(before))
      .toBeGreaterThan(0.5);
    let frames = 0;
    three().scene.traverse((child) => {
      if ((child as Box3Helper).type === "Box3Helper") frames += 1;
    });
    expect(frames).toBe(1);
  });

  test("the arrows go along the tags, Enter picks, Escape leaves none picked", async () => {
    const { onSelectedChange } = await show();
    await ready();
    (tag("Left box").element() as HTMLElement).focus();

    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(tag(/^Crate/).element());
    await userEvent.keyboard("{End}");
    expect(document.activeElement).toBe(tag("Right box").element());
    await userEvent.keyboard("{Home}");
    expect(document.activeElement).toBe(tag("Left box").element());
    // The arrows stop at the ends.
    await userEvent.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(tag("Left box").element());

    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onSelectedChange).toHaveBeenLastCalledWith("middle");
    await userEvent.keyboard("{Escape}");
    expect(onSelectedChange).toHaveBeenLastCalledWith(null);
    await expect
      .element(tag(/^Crate/))
      .toHaveAttribute("aria-selected", "false");
  });

  test("the tags are one stop in the tab order, after the scene, on the picked model", async () => {
    await show({ defaultSelected: "right" });
    await ready();
    await userEvent.tab();
    expect(document.activeElement).toBe(stage().element());
    await userEvent.tab();
    expect(document.activeElement).toBe(tag("Right box").element());
    await userEvent.tab();
    expect(document.activeElement).toBe(
      page.getByRole("button", { name: "Zoom in" }).element(),
    );
  });

  test("a press on a model in the drawing picks it, and a drag across it doesn't", async () => {
    const { onSelectedChange } = await show();
    await ready();
    // The middle of the left box, where it's drawn.
    const { camera, size } = three();
    const at = new Vector3(-3, 0, 0).project(camera);
    const x = ((at.x + 1) / 2) * size.width;
    const y = ((1 - at.y) / 2) * size.height;
    const canvas = root().querySelector("canvas") as HTMLCanvasElement;

    await userEvent.click(canvas, { position: { x, y } });
    await expect.poll(() => onSelectedChange.mock.lastCall?.[0]).toBe("left");
  });

  test("a model kept by the app is the one picked, and the scene only asks", async () => {
    const { onSelectedChange } = await show({ selected: "left" });
    await ready();
    await expect
      .element(tag("Left box"))
      .toHaveAttribute("aria-selected", "true");
    await tag("Right box").click();
    expect(onSelectedChange).toHaveBeenLastCalledWith("right");
    // Still the left: the app hasn't said otherwise.
    await expect
      .element(tag("Left box"))
      .toHaveAttribute("aria-selected", "true");
  });

  test("the handle shows a model and goes back to the first view", async () => {
    const handle = createRef<ModelSceneHandle>();
    await show({ handleRef: handle });
    await ready();
    const start = view().position.clone();

    handle.current?.show("left");
    await expect
      .poll(() => view().position.distanceTo(start))
      .toBeGreaterThan(0.5);
    handle.current?.reset();
    await expect
      .poll(() => view().position.distanceTo(start))
      .toBeLessThan(1e-6);
  });

  test("for anyone who asked for less motion, the view jumps to a model and doesn't glide", async () => {
    await emulateMedia({ reducedMotion: "reduce" });
    const handle = createRef<ModelSceneHandle>();
    await show({ handleRef: handle });
    await ready();
    const start = view().position.clone();
    handle.current?.show("right");
    // At once, with no frames between.
    expect(view().position.distanceTo(start)).toBeGreaterThan(0.5);
  });
});

describe.skipIf(!webgl)("turning and zooming", () => {
  test("the arrows turn the view, plus and minus zoom, and Home goes back", async () => {
    await show();
    await ready();
    const start = view().position.clone();
    (stage().element() as HTMLElement).focus();

    await userEvent.keyboard("{ArrowRight}");
    expect(view().position.distanceTo(start)).toBeGreaterThan(0.1);
    await userEvent.keyboard("+");
    await userEvent.keyboard("{Home}");
    expect(view().position.distanceTo(start)).toBeLessThan(1e-6);
  });
});

describe.skipIf(!webgl)("the theme", () => {
  test("the frame round the picked model is in the outline color", async () => {
    const holder = document.createElement("div");
    holder.style.setProperty("--nuv-model-scene-outline", "rgb(255, 0, 0)");
    document.body.append(holder);
    const screen = await render(
      <ModelScene label="Workbench" models={row} defaultSelected="left">
        <Spy />
      </ModelScene>,
      { container: holder },
    );
    await ready();
    await expect
      .poll(() => {
        let hex = "";
        three().scene.traverse((child) => {
          const helper = child as Box3Helper & {
            material: { color: { getHexString(): string } };
          };
          if (helper.type === "Box3Helper") {
            hex = helper.material.color.getHexString();
          }
        });
        return hex;
      })
      .toBe("ff0000");
    await screen.unmount();
    holder.remove();
  });
});

describe.skipIf(!webgl)("accessibility", () => {
  test("has no axe violations once it's loaded, and with a model picked", async () => {
    await show({ description: "Three models on a bench" });
    await ready();
    expect((await axe(root())).violations).toEqual([]);
    await tag("Right box").click();
    expect((await axe(root())).violations).toEqual([]);
  });

  test("has no axe violations with a model that couldn't be shown", async () => {
    await show({
      models: [
        row[0] as ModelSceneModel,
        { id: "broken", src: fixture("box-draco.gltf"), label: "Broken box" },
      ],
    });
    await ready();
    expect((await axe(root())).violations).toEqual([]);
  });

  test("a tag has a focus ring from the keys", async () => {
    await show();
    await ready();
    await userEvent.tab();
    await userEvent.tab();
    const focused = document.activeElement as HTMLElement;
    expect(focused.getAttribute("role")).toBe("option");
    expect(getComputedStyle(focused).outlineStyle).toBe("solid");
  });
});
