import { z } from "zod";
import { projectSceneSchema } from "@/domain/scene/schema";

export const createProjectSchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(2000).optional().nullable(),
});

export const updateProjectSchema = createProjectSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided",
  });

export const createRevisionSchema = z.object({
  scene: projectSceneSchema.optional(),
});
