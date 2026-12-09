import {Prisma} from '@prisma/client';
import {prisma} from '../config/prisma';

const publicSelect = {
    idUsuario: true,
    email: true,
    usuario: true,
    rol: true,
    debeCambiarPassword: true,
    activo: true,
    createdAt: true,
    updatedAt: true,
    personaId: true,
} satisfies Prisma.UsuarioSelect;

export const usuarioRepository = {
    buscarTodos: () => prisma.usuario.findMany({select: publicSelect}),

    buscarPorId: (idUsuario: number) =>
        prisma.usuario.findUnique({where: {idUsuario}, select: publicSelect}),

    buscarConPassword: (idUsuario: number) =>
        prisma.usuario.findUnique({
            where: {idUsuario},
            select: {...publicSelect, passwordHash: true},
        }),

    buscarPorEmail: (email: string) =>
        prisma.usuario.findUnique({
            where: {email},
            select: {...publicSelect, passwordHash: true},
        }),

    buscarPorDni: (dni: string) =>
        prisma.usuario.findFirst({
            where: {persona: {dni}},
            select: {...publicSelect, passwordHash: true},
        }),

    buscarPerfil: (idUsuario: number) =>
        prisma.usuario.findUnique({
            where: {idUsuario},
            select: {
                ...publicSelect,
                persona: {select: {dni: true, nombre: true, apellido: true, telefono: true, fechaNac: true}},
            },
        }),

    crear: (data: Prisma.UsuarioCreateInput) =>
        prisma.usuario.create({data, select: publicSelect}),

    actualizar: (idUsuario: number, data: Prisma.UsuarioUpdateInput) =>
        prisma.usuario.update({where: {idUsuario}, data, select: publicSelect}),

    // Actualiza el email de la cuenta de la persona; si no tiene cuenta, se la crea.
    guardarEmail: (personaId: number, email: string, cuenta: Prisma.UsuarioCreateWithoutPersonaInput) =>
        prisma.usuario.upsert({
            where: {personaId},
            update: {email},
            create: {...cuenta, persona: {connect: {idPersona: personaId}}},
        }),

    eliminar: (idUsuario: number) => prisma.usuario.delete({where: {idUsuario}}),
};
