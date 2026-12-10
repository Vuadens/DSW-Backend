import {Router} from 'express';
import {materialController} from '../controllers/material.controller';
import {validate, validateParams} from '../middlewares/validate.middleware';
import {createMaterialSchema, materialIdSchema, updateMaterialSchema} from '../../schemas/material.schema';
import {authorize} from '../middlewares/auth.middleware';
import {Rol} from '@prisma/client';

export const materialRouter = Router();

materialRouter.use(authorize(Rol.ADMINISTRADOR));

materialRouter.get('/', materialController.listar);
materialRouter.get('/:id', validateParams(materialIdSchema), materialController.obtener);
materialRouter.post('/', validate(createMaterialSchema), materialController.crear);
materialRouter.patch('/:id', validateParams(materialIdSchema), validate(updateMaterialSchema), materialController.actualizar);
materialRouter.delete('/:id', validateParams(materialIdSchema), materialController.eliminar);
