import { materialRepository } from '../repositories/material.repository';
import { CreateMaterialInput, UpdateMaterialInput } from '../schemas/material.schema';
import { HttpError } from '../utils/http-error';

export const materialService = {
  listar: () => materialRepository.buscarTodos(),

  obtener: async (id: number) => {
    const material = await materialRepository.buscarPorId(id);
    if (!material) {
      throw new HttpError(404, 'Material no encontrado');
    }
    return material;
  },

  crear: async (data: CreateMaterialInput) => {
    if (await materialRepository.buscarPorDescripcion(data.descripcion)) {
      throw new HttpError(409, 'Ya existe un material con esa descripción');
    }
    return materialRepository.crear(data);
  },

  actualizar: async (id: number, data: UpdateMaterialInput) => {
    await materialService.obtener(id);
    if (data.descripcion && (await materialRepository.buscarPorDescripcion(data.descripcion, id))) {
      throw new HttpError(409, 'Ya existe otro material con esa descripción');
    }
    return materialRepository.actualizar(id, data);
  },

  eliminar: async (id: number) => {
    await materialService.obtener(id);
    return materialRepository.eliminar(id);
  },
};
