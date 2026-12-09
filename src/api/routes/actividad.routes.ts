import {Router} from 'express';
import {actividadController} from '../controllers/actividad.controller';
import {validate, validateParams} from '../middlewares/validate.middleware';
import {actividadIdSchema, createActividadSchema, updateActividadSchema} from '../../schemas/actividad.schema';
import {authorize} from '../middlewares/auth.middleware';
import {Rol} from '@prisma/client';

export const actividadRouter = Router();

actividadRouter.get('/', actividadController.listar);
actividadRouter.get('/:id', validateParams(actividadIdSchema), actividadController.obtener);
actividadRouter.post('/', authorize(Rol.ADMINISTRADOR), validate(createActividadSchema), actividadController.crear);
actividadRouter.patch('/:id', authorize(Rol.ADMINISTRADOR), validateParams(actividadIdSchema), validate(updateActividadSchema), actividadController.actualizar);
actividadRouter.delete('/:id', authorize(Rol.ADMINISTRADOR), validateParams(actividadIdSchema), actividadController.eliminar);
