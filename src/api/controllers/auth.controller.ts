import {authService} from '../../services/auth.service';
import {createSocio} from '../../services/socio.service';
import {asyncHandler} from '../../utils/async-handler';

export const authController = {
    login: asyncHandler(async (req, res) => {
        res.json(await authService.login(req.body));
    }),

    registro: asyncHandler(async (req, res) => {
        res.status(201).json(await createSocio(req.body));
    }),

    cambiarPassword: asyncHandler(async (req, res) => {
        res.json(await authService.cambiarPassword(req.user!.id, req.body));
    }),

    me: asyncHandler(async (req, res) => {
        res.json(await authService.me(req.user!.id));
    }),
};
