import { z } from "zod";

const id = z.string().min(1).max(128);
const millimetres = z.number().finite().nonnegative();
const point2D = z.object({ x: millimetres, y: millimetres }).strict();

export const projectSceneSchema = z
  .object({
    schemaVersion: z.literal(1),
    units: z.literal("mm"),
    floors: z.array(
      z
        .object({
          id,
          name: z.string().min(1).max(120),
          elevationMm: z.number().finite(),
          walls: z.array(
            z.object({
              id,
              start: point2D,
              end: point2D,
              thicknessMm: millimetres.positive(),
              heightMm: millimetres.positive(),
            }),
          ),
          doors: z.array(
            z.object({
              id,
              wallId: id,
              offsetMm: millimetres,
              widthMm: millimetres.positive(),
              heightMm: millimetres.positive(),
            }),
          ),
          windows: z.array(
            z.object({
              id,
              wallId: id,
              offsetMm: millimetres,
              widthMm: millimetres.positive(),
              heightMm: millimetres.positive(),
              sillHeightMm: millimetres,
            }),
          ),
          rooms: z.array(
            z.object({
              id,
              name: z.string().min(1).max(120),
              wallIds: z.array(id),
            }),
          ),
          objects: z.array(
            z.object({
              id,
              type: z.string().min(1).max(80),
              position: point2D,
              rotationDeg: z.number().finite(),
            }),
          ),
        })
        .strict(),
    ),
  })
  .strict();

export type ProjectSceneInput = z.infer<typeof projectSceneSchema>;
