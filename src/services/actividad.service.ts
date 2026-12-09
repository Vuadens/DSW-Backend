import { actividadRepository } from '../repositories/actividad.repository';
import { CreateActividadInput, UpdateActividadInput } from '../schemas/actividad.schema';
import { HttpError } from '../utils/http-error';
import * as PlanRepository from '../repositories/plan.repository';

const CUPO_MAXIMO_LIMITE = 500;

const validarCupo = (cupoMaximo?: number) => {
  if (cupoMaximo !== undefined && cupoMaximo > CUPO_MAXIMO_LIMITE) {
    throw new HttpError(400, `El cupo máximo no puede superar ${CUPO_MAXIMO_LIMITE}`);
  }
};

const validarPlanes = async (planes?: number[]) => {
  if (!planes || planes.length === 0) return;
  const existentes = await PlanRepository.contarPlanesPorIds(planes);
  if (existentes !== new Set(planes).size) {
    throw new HttpError(400, 'Alguno de los planes indicados no existe');
  }
};

export const actividadService = {
  listar: () => actividadRepository.buscarTodos(),

  obtener: async (id: number) => {
    const actividad = await actividadRepository.buscarPorId(id);
    if (!actividad) {
      throw new HttpError(404, 'Actividad no encontrada');
    }
    return actividad;
  },

  crear: async (data: CreateActividadInput) => {
    const nombre = data.nombre.trim();
    if (await actividadRepository.buscarPorNombre(nombre)) {
      throw new HttpError(409, 'Ya existe una actividad con ese nombre');
    }
    validarCupo(data.cupoMaximo);
    await validarPlanes(data.planes);
    return actividadRepository.crear({ ...data, nombre });
  },

  actualizar: async (id: number, data: UpdateActividadInput) => {
    await actividadService.obtener(id);
    const cambios = { ...data };
    if (data.nombre) {
      cambios.nombre = data.nombre.trim();
      if (await actividadRepository.buscarPorNombre(cambios.nombre, id)) {
        throw new HttpError(409, 'Ya existe otra actividad con ese nombre');
      }
    }
    validarCupo(data.cupoMaximo);
    await validarPlanes(data.planes);
    return actividadRepository.actualizar(id, cambios);
  },

  eliminar: async (id: number) => {
    await actividadService.obtener(id);
    return actividadRepository.eliminar(id);
  },
};
