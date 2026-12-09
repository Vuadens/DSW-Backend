import {Router} from 'express';
import {usuarioController} from '../controllers/usuario.controller';
import {validate, validateParams} from '../middlewares/validate.middleware';
import {createUsuarioSchema, updateUsuarioSchema, usuarioIdSchema} from '../../schemas/usuario.schema';
import {authorize} from '../middlewares/auth.middleware';
import {Rol} from '@prisma/client';

export const usuarioRouter = Router();

// Toda la gestion de usuarios es exclusiva del administrador
usuarioRouter.use(authorize(Rol.ADMINISTRADOR));

usuarioRouter.get('/', usuarioController.listar);
usuarioRouter.get('/:id', validateParams(usuarioIdSchema), usuarioController.obtener);
usuarioRouter.post('/', validate(createUsuarioSchema), usuarioController.crear);
usuarioRouter.patch('/:id', validateParams(usuarioIdSchema), validate(updateUsuarioSchema), usuarioController.actualizar);
usuarioRouter.delete('/:id', validateParams(usuarioIdSchema), usuarioController.eliminar);
