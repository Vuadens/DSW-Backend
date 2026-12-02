import { actividadRepository } from '../../src/repositories/actividad.repository';
import * as PlanRepository from '../../src/repositories/plan.repository';
import { actividadService } from '../../src/services/actividad.service';
import { HttpError } from '../../src/utils/http-error';

// Los repositorios se reemplazan por mocks: el test no usa la base de datos.
jest.mock('../../src/repositories/actividad.repository');
jest.mock('../../src/repositories/plan.repository');
const repo = jest.mocked(actividadRepository);
const planRepo = jest.mocked(PlanRepository);

const actividadBasica = {
  nombre: 'Funcional',
  descripcion: 'Circuito de alta intensidad',
  cupoMaximo: 20,
};

describe('actividadService.crear', () => {
  it('crea la actividad con el nombre sin espacios de más', async () => {
    repo.buscarPorNombre.mockResolvedValue(null);
    repo.crear.mockResolvedValue({ id: 1, ...actividadBasica } as never);

    const creada = await actividadService.crear({ ...actividadBasica, nombre: '  Funcional  ' });

    expect(repo.buscarPorNombre).toHaveBeenCalledWith('Funcional');
    expect(repo.crear).toHaveBeenCalledWith(actividadBasica);
    expect(creada).toMatchObject({ id: 1, nombre: 'Funcional' });
  });

  it('rechaza con 409 un nombre que ya existe y no crea nada', async () => {
    repo.buscarPorNombre.mockResolvedValue({ id: 4, nombre: 'Funcional' } as never);

    const intento = actividadService.crear(actividadBasica);

    await expect(intento).rejects.toThrow(HttpError);
    await expect(intento).rejects.toMatchObject({ status: 409 });
    expect(repo.crear).not.toHaveBeenCalled();
  });

  it('acepta un cupo máximo de 500', async () => {
    repo.buscarPorNombre.mockResolvedValue(null);

    await actividadService.crear({ ...actividadBasica, cupoMaximo: 500 });

    expect(repo.crear).toHaveBeenCalledWith(expect.objectContaining({ cupoMaximo: 500 }));
  });

  it('rechaza con 400 un cupo máximo mayor a 500 y no crea nada', async () => {
    repo.buscarPorNombre.mockResolvedValue(null);

    const intento = actividadService.crear({ ...actividadBasica, cupoMaximo: 501 });

    await expect(intento).rejects.toMatchObject({ status: 400 });
    expect(repo.crear).not.toHaveBeenCalled();
  });

  it('rechaza con 400 si alguno de los planes no existe y no crea nada', async () => {
    repo.buscarPorNombre.mockResolvedValue(null);
    planRepo.contarPlanesPorIds.mockResolvedValue(1);

    const intento = actividadService.crear({ ...actividadBasica, planes: [1, 2] });

    await expect(intento).rejects.toMatchObject({ status: 400 });
    expect(planRepo.contarPlanesPorIds).toHaveBeenCalledWith([1, 2]);
    expect(repo.crear).not.toHaveBeenCalled();
  });

  it('cuenta una sola vez los planes repetidos', async () => {
    repo.buscarPorNombre.mockResolvedValue(null);
    planRepo.contarPlanesPorIds.mockResolvedValue(1);

    await actividadService.crear({ ...actividadBasica, planes: [3, 3] });

    expect(repo.crear).toHaveBeenCalledWith(expect.objectContaining({ planes: [3, 3] }));
  });

  it('no consulta los planes si no se indica ninguno', async () => {
    repo.buscarPorNombre.mockResolvedValue(null);

    await actividadService.crear({ ...actividadBasica, planes: [] });

    expect(planRepo.contarPlanesPorIds).not.toHaveBeenCalled();
    expect(repo.crear).toHaveBeenCalled();
  });
});

describe('actividadService.actualizar', () => {
  it('rechaza con 404 una actividad que no existe y no actualiza nada', async () => {
    repo.buscarPorId.mockResolvedValue(null);

    const intento = actividadService.actualizar(9, { cupoMaximo: 30 });

    await expect(intento).rejects.toMatchObject({ status: 404 });
    expect(repo.actualizar).not.toHaveBeenCalled();
  });

  it('permite guardar la actividad con su mismo nombre', async () => {
    repo.buscarPorId.mockResolvedValue({ id: 3, ...actividadBasica } as never);
    repo.buscarPorNombre.mockResolvedValue(null);

    await actividadService.actualizar(3, { nombre: ' Funcional ' });

    expect(repo.buscarPorNombre).toHaveBeenCalledWith('Funcional', 3);
    expect(repo.actualizar).toHaveBeenCalledWith(3, { nombre: 'Funcional' });
  });

  it('rechaza con 409 un nombre que ya usa otra actividad', async () => {
    repo.buscarPorId.mockResolvedValue({ id: 3, ...actividadBasica } as never);
    repo.buscarPorNombre.mockResolvedValue({ id: 8, nombre: 'Yoga' } as never);

    const intento = actividadService.actualizar(3, { nombre: 'Yoga' });

    await expect(intento).rejects.toMatchObject({ status: 409 });
    expect(repo.actualizar).not.toHaveBeenCalled();
  });

  it('rechaza con 400 un cupo máximo mayor a 500 y no actualiza nada', async () => {
    repo.buscarPorId.mockResolvedValue({ id: 3, ...actividadBasica } as never);

    const intento = actividadService.actualizar(3, { cupoMaximo: 501 });

    await expect(intento).rejects.toMatchObject({ status: 400 });
    expect(repo.actualizar).not.toHaveBeenCalled();
  });

  it('no consulta el nombre si no se está cambiando', async () => {
    repo.buscarPorId.mockResolvedValue({ id: 3, ...actividadBasica } as never);

    await actividadService.actualizar(3, { cupoMaximo: 30 });

    expect(repo.buscarPorNombre).not.toHaveBeenCalled();
    expect(repo.actualizar).toHaveBeenCalledWith(3, { cupoMaximo: 30 });
  });
});

describe('actividadService.obtener', () => {
  it('devuelve la actividad cuando existe', async () => {
    repo.buscarPorId.mockResolvedValue({ id: 3, ...actividadBasica } as never);

    const actividad = await actividadService.obtener(3);

    expect(repo.buscarPorId).toHaveBeenCalledWith(3);
    expect(actividad).toMatchObject({ id: 3, nombre: 'Funcional' });
  });

  it('rechaza con 404 una actividad que no existe', async () => {
    repo.buscarPorId.mockResolvedValue(null);

    await expect(actividadService.obtener(9)).rejects.toMatchObject({ status: 404 });
  });
});

describe('actividadService.eliminar', () => {
  it('borra la actividad cuando existe', async () => {
    repo.buscarPorId.mockResolvedValue({ id: 3, ...actividadBasica } as never);

    await actividadService.eliminar(3);

    expect(repo.eliminar).toHaveBeenCalledWith(3);
  });

  it('rechaza con 404 una actividad que no existe y no borra nada', async () => {
    repo.buscarPorId.mockResolvedValue(null);

    const intento = actividadService.eliminar(9);

    await expect(intento).rejects.toMatchObject({ status: 404 });
    expect(repo.eliminar).not.toHaveBeenCalled();
  });
});
