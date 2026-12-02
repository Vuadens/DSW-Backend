import { actividadService } from '../../services/actividad.service';
import { asyncHandler } from '../../utils/async-handler';

export const actividadController = {
  listar: asyncHandler(async (_req, res) => {
    res.json(await actividadService.listar());
  }),

  obtener: asyncHandler(async (req, res) => {
    res.json(await actividadService.obtener(Number(req.params.id)));
  }),

  crear: asyncHandler(async (req, res) => {
    res.status(201).json(await actividadService.crear(req.body));
  }),

  actualizar: asyncHandler(async (req, res) => {
    res.json(await actividadService.actualizar(Number(req.params.id), req.body));
  }),

  eliminar: asyncHandler(async (req, res) => {
    await actividadService.eliminar(Number(req.params.id));
    res.status(204).end();
  }),
};
