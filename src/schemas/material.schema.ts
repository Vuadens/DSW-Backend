import { z } from 'zod';

export const createMaterialSchema = z.object({
  descripcion: z.string().trim().min(1, 'La descripción es obligatoria'),
  stock: z.number().int().nonnegative('El stock no puede ser negativo'),
});

export const updateMaterialSchema = createMaterialSchema.partial();

export const materialIdSchema = z.object({
  id: z.coerce.number().int().positive('El id debe ser un entero positivo'),
});

export type CreateMaterialInput = z.infer<typeof createMaterialSchema>;
export type UpdateMaterialInput = z.infer<typeof updateMaterialSchema>;
