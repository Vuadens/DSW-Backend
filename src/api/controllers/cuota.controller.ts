import { cuotaService } from '../../services/cuota.service';
import { asyncHandler } from '../../utils/async-handler';

export const cuotaController = {
  listar: asyncHandler(async (req, res) => {
    res.json(await cuotaService.listar(req.user!));
  }),

  registrarCobro: asyncHandler(async (req, res) => {
    res.status(201).json(await cuotaService.registrarCobro(req.body));
  }),
};
