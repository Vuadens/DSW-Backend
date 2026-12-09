import {usuarioService} from '../../services/usuario.service';
import {asyncHandler} from '../../utils/async-handler';

export const usuarioController = {
    listar: asyncHandler(async (_req, res) => {
        res.json(await usuarioService.listar());
    }),

    obtener: asyncHandler(async (req, res) => {
        res.json(await usuarioService.obtener(Number(req.params.id)));
    }),

    crear: asyncHandler(async (req, res) => {
        res.status(201).json(await usuarioService.crear(req.body));
    }),

    actualizar: asyncHandler(async (req, res) => {
        res.json(await usuarioService.actualizar(Number(req.params.id), req.body, req.user!.id));
    }),

    eliminar: asyncHandler(async (req, res) => {
        await usuarioService.eliminar(Number(req.params.id), req.user!.id);
        res.status(204).end();
    }),
};
