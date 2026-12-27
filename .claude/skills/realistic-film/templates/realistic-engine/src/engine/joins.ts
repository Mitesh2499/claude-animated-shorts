// Several places in one film: melt, whip, dive, iris, flash ... (all joins: engine/stage.ts of the voxel engine). Give each place its own keys that start before and end after it.
import { sequence as seq, Join } from "./stage";
import type { Film, Pic } from "./View";
export const sequence = seq as unknown as (L: { from: number; join?: Join; frame: (t: number) => Pic }[]) => Film["frame"];
/** build a place only when it is first shown */
export const lazy = (make: () => (t: number) => Pic) => { let f: ((t: number) => Pic) | null = null; return (t: number): Pic => (f ??= make())(t); };
