import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';

export const cuotaRepository = {
  buscarTodos: (socioId?: number) =>
    prisma.cuota.findMany({
      where: { socioId },
      orderBy: { mesAnio: 'desc' },
    }),

  buscarSocioConPlan: (idSocio: number) =>
    prisma.socio.findUnique({
      where: { idPersona: idSocio },
      include: { plan: true },
    }),

  buscarPorMes: (socioId: number, mesAnio: Date) =>
    prisma.cuota.findUnique({
      where: {
        socioId_mesAnio: { socioId, mesAnio },
      },
    }),

  crear: (data: { socioId: number; mesAnio: Date; valor: Prisma.Decimal }) =>
    prisma.cuota.create({ data }),
};
