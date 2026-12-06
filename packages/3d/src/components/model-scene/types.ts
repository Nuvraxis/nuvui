import type { ModelFormat } from "../../core/format";

/** Three numbers along x, y and z. */
export type ModelSceneVector = readonly [x: number, y: number, z: number];

/** One model in a scene, and where it stands. */
export interface ModelSceneModel {
  /** Tells the model from the others. It's what `selected` holds. */
  id: string;
  /**
   * The model: the address of a `.glb`, `.gltf` or `.stl` file, or files
   * the person picked, as `ModelViewer` takes it.
   */
  src: string | URL | File | readonly File[];
  /** The format, for an address or a file whose name doesn't say. */
  format?: ModelFormat;
  /**
   * What the model is, such as "Oak chair". It's written on its tag, and
   * read as the tag's name.
   */
  label: string;
  /** A longer description, read after its name on its tag. */
  description?: string;
  /**
   * Where the model's own origin goes, in the scene's units, which are the
   * models' own.
   * @default [0, 0, 0]
   */
  position?: ModelSceneVector;
  /**
   * How far it's turned round x, y and z, in degrees. Turning round y
   * turns it on the floor.
   * @default [0, 0, 0]
   */
  rotation?: ModelSceneVector;
  /**
   * How much larger it's drawn, as one number or one for each axis. A
   * model in millimeters is drawn beside one in meters at 0.001.
   * @default 1
   */
  scale?: number | ModelSceneVector;
}

/** What `handleRef` is given, to move the view from outside the scene. */
export interface ModelSceneHandle {
  /** Moves the view to the model, and frames it. */
  show(id: string): void;
  /** Goes back to the first view, with every model in it. */
  reset(): void;
}
