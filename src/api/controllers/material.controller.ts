import { materialService } from '../../services/material.service';
import { asyncHandler } from '../../utils/async-handler';

export const materialController = {
  listar: asyncHandler(async (_req, res) => {
    res.json(await materialService.listar());
  }),

  obtener: asyncHandler(async (req, res) => {
    res.json(await materialService.obtener(Number(req.params.id)));
  }),

  crear: asyncHandler(async (req, res) => {
    res.status(201).json(await materialService.crear(req.body));
  }),

  actualizar: asyncHandler(async (req, res) => {
    res.json(await materialService.actualizar(Number(req.params.id), req.body));
  }),

  eliminar: asyncHandler(async (req, res) => {
    await materialService.eliminar(Number(req.params.id));
    res.status(204).end();
  }),
};
