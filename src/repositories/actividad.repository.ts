import { prisma } from '../config/prisma';
import { CreateActividadInput } from '../schemas/actividad.schema';

// Los planes que incluyen la actividad, para que el frontend no haga pedidos extra.
const incluir = { planes: { select: { idPlan: true, nombre: true } } } as const;

const conPlanes = (planes?: number[]) =>
  planes !== undefined ? { planes: { set: planes.map((idPlan) => ({ idPlan })) } } : {};

export const actividadRepository = {
  buscarTodos: () => prisma.actividad.findMany({ include: incluir }),

  buscarPorId: (id: number) => prisma.actividad.findUnique({ where: { id }, include: incluir }),

  buscarPorNombre: (nombre: string, excludeId?: number) =>
      prisma.actividad.findFirst({
        where: {
          nombre: { equals: nombre },
          ...(excludeId ? { NOT: { id: excludeId } } : {}),
        },
      }),

  crear: ({ planes, ...data }: CreateActividadInput) =>
      prisma.actividad.create({
        data: { ...data, ...(planes ? { planes: { connect: planes.map((idPlan) => ({ idPlan })) } } : {}) },
        include: incluir,
      }),

  actualizar: (id: number, { planes, ...data }: Partial<CreateActividadInput>) =>
      prisma.actividad.update({ where: { id }, data: { ...data, ...conPlanes(planes) }, include: incluir }),

  eliminar: (id: number) => prisma.actividad.delete({ where: { id } }),
};
