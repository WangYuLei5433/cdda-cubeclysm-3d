export const FLOOR: number;
export const TOP: number;
/** How a library slot stands on a mount: in the cabin, on the ground, on its edges, on the roof, as a piece of the shell. */
export type Place = 'tile' | 'ground' | 'edge' | 'roof' | 'shell';
export interface Shelf {
  place: Place;
  /** The shell's cells it draws, `a|b` (parts-shell.js). */
  cell?: string;
  /** For doors (true) or for anything else (false) in that cell. */
  leaf?: boolean;
  /** Every part id or pattern its looks draw. */
  parts: string[];
}
export interface Body {
  covers(mount: string, id: string): boolean;
  /** Whether the vehicle has a model of its own. */
  body: boolean;
  /** Parts nobody can see. */
  unseen: string[];
  floor?: number;
  top?: number | Record<string, number>;
  spots?: Record<string, [number, number]>;
}
export interface Placed {
  /** Index into the shelves. */
  shelf: number;
  mount: string;
  /** The mount whose parts it shows, only these. */
  from: string;
  only: string[];
  x: number;
  y: number;
  z: number;
  /** About Y, after `size`. */
  turn: number;
  size?: [number, number, number];
  /** Where a sliding door goes. */
  slide?: [number, number, number];
}
/** The measure of a vehicle closed into a shell: the middle and width of a column of tiles, its height against a car's. */
export interface Frame { x(my: number): number; wide(my: number): number; high: number; floor: number; top: number }
export function matches(patterns: readonly string[], id: string): boolean;
export function frameOf(mounted: ReadonlyMap<string, readonly string[]>): Frame | null;
export function arrange(mounted: ReadonlyMap<string, readonly string[]>, shelves: readonly Shelf[], kit: Body): Placed[];
