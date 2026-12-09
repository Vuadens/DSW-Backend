import { Router } from 'express';
import { Rol } from '@prisma/client';
import { cuotaController } from '../controllers/cuota.controller';
import { authorize } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { registrarCobroSchema } from '../../schemas/cuota.schema';

export const cuotaRouter = Router();

cuotaRouter.get('/', authorize(Rol.ADMINISTRADOR, Rol.SOCIO), cuotaController.listar);
cuotaRouter.post('/', authorize(Rol.ADMINISTRADOR), validate(registrarCobroSchema), cuotaController.registrarCobro);
