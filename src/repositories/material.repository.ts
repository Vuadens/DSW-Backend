import { prisma } from '../config/prisma';
import { CreateMaterialInput, UpdateMaterialInput } from '../schemas/material.schema';

export const materialRepository = {
  buscarTodos: () => prisma.material.findMany(),

  buscarPorId: (idMaterial: number) => prisma.material.findUnique({ where: { idMaterial } }),

  buscarPorDescripcion: (descripcion: string, excludeId?: number) =>
    prisma.material.findFirst({
      where: {
        descripcion: { equals: descripcion },
        ...(excludeId ? { NOT: { idMaterial: excludeId } } : {}),
      },
    }),

  crear: (data: CreateMaterialInput) => prisma.material.create({ data }),

  actualizar: (idMaterial: number, data: UpdateMaterialInput) =>
    prisma.material.update({ where: { idMaterial }, data }),

  eliminar: (idMaterial: number) => prisma.material.delete({ where: { idMaterial } }),
};
