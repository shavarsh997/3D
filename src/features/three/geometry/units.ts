import { mmToM } from "@/domain/geometry/units";
import type { Millimetres } from "@/domain/scene/types";

/** One Three.js world unit equals one metre. */
export const mmToMeters = (millimetres: Millimetres): number => mmToM(millimetres);
