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

describe('actividadService.create', () => {
  it('crea la actividad con el nombre sin espacios de más', async () => {
    repo.findByNombre.mockResolvedValue(null);
    repo.create.mockResolvedValue({ id: 1, ...actividadBasica } as never);

    const creada = await actividadService.create({ ...actividadBasica, nombre: '  Funcional  ' });

    expect(repo.findByNombre).toHaveBeenCalledWith('Funcional');
    expect(repo.create).toHaveBeenCalledWith(actividadBasica);
    expect(creada).toMatchObject({ id: 1, nombre: 'Funcional' });
  });

  it('rechaza con 409 un nombre que ya existe y no crea nada', async () => {
    repo.findByNombre.mockResolvedValue({ id: 4, nombre: 'Funcional' } as never);

    const intento = actividadService.create(actividadBasica);

    await expect(intento).rejects.toThrow(HttpError);
    await expect(intento).rejects.toMatchObject({ status: 409 });
    expect(repo.create).not.toHaveBeenCalled();
  });

  it('acepta un cupo máximo de 500', async () => {
    repo.findByNombre.mockResolvedValue(null);

    await actividadService.create({ ...actividadBasica, cupoMaximo: 500 });

    expect(repo.create).toHaveBeenCalledWith(expect.objectContaining({ cupoMaximo: 500 }));
  });

  it('rechaza con 400 un cupo máximo mayor a 500 y no crea nada', async () => {
    repo.findByNombre.mockResolvedValue(null);

    const intento = actividadService.create({ ...actividadBasica, cupoMaximo: 501 });

    await expect(intento).rejects.toMatchObject({ status: 400 });
    expect(repo.create).not.toHaveBeenCalled();
  });

  it('rechaza con 400 si alguno de los planes no existe y no crea nada', async () => {
    repo.findByNombre.mockResolvedValue(null);
    planRepo.contarPlanesPorIds.mockResolvedValue(1);

    const intento = actividadService.create({ ...actividadBasica, planes: [1, 2] });

    await expect(intento).rejects.toMatchObject({ status: 400 });
    expect(planRepo.contarPlanesPorIds).toHaveBeenCalledWith([1, 2]);
    expect(repo.create).not.toHaveBeenCalled();
  });

  it('cuenta una sola vez los planes repetidos', async () => {
    repo.findByNombre.mockResolvedValue(null);
    planRepo.contarPlanesPorIds.mockResolvedValue(1);

    await actividadService.create({ ...actividadBasica, planes: [3, 3] });

    expect(repo.create).toHaveBeenCalledWith(expect.objectContaining({ planes: [3, 3] }));
  });

  it('no consulta los planes si no se indica ninguno', async () => {
    repo.findByNombre.mockResolvedValue(null);

    await actividadService.create({ ...actividadBasica, planes: [] });

    expect(planRepo.contarPlanesPorIds).not.toHaveBeenCalled();
    expect(repo.create).toHaveBeenCalled();
  });
});

describe('actividadService.update', () => {
  it('rechaza con 404 una actividad que no existe y no actualiza nada', async () => {
    repo.findById.mockResolvedValue(null);

    const intento = actividadService.update(9, { cupoMaximo: 30 });

    await expect(intento).rejects.toMatchObject({ status: 404 });
    expect(repo.update).not.toHaveBeenCalled();
  });

  it('permite guardar la actividad con su mismo nombre', async () => {
    repo.findById.mockResolvedValue({ id: 3, ...actividadBasica } as never);
    repo.findByNombre.mockResolvedValue(null);

    await actividadService.update(3, { nombre: ' Funcional ' });

    expect(repo.findByNombre).toHaveBeenCalledWith('Funcional', 3);
    expect(repo.update).toHaveBeenCalledWith(3, { nombre: 'Funcional' });
  });

  it('rechaza con 409 un nombre que ya usa otra actividad', async () => {
    repo.findById.mockResolvedValue({ id: 3, ...actividadBasica } as never);
    repo.findByNombre.mockResolvedValue({ id: 8, nombre: 'Yoga' } as never);

    const intento = actividadService.update(3, { nombre: 'Yoga' });

    await expect(intento).rejects.toMatchObject({ status: 409 });
    expect(repo.update).not.toHaveBeenCalled();
  });

  it('rechaza con 400 un cupo máximo mayor a 500 y no actualiza nada', async () => {
    repo.findById.mockResolvedValue({ id: 3, ...actividadBasica } as never);

    const intento = actividadService.update(3, { cupoMaximo: 501 });

    await expect(intento).rejects.toMatchObject({ status: 400 });
    expect(repo.update).not.toHaveBeenCalled();
  });

  it('no consulta el nombre si no se está cambiando', async () => {
    repo.findById.mockResolvedValue({ id: 3, ...actividadBasica } as never);

    await actividadService.update(3, { cupoMaximo: 30 });

    expect(repo.findByNombre).not.toHaveBeenCalled();
    expect(repo.update).toHaveBeenCalledWith(3, { cupoMaximo: 30 });
  });
});

describe('actividadService.getById', () => {
  it('devuelve la actividad cuando existe', async () => {
    repo.findById.mockResolvedValue({ id: 3, ...actividadBasica } as never);

    const actividad = await actividadService.getById(3);

    expect(repo.findById).toHaveBeenCalledWith(3);
    expect(actividad).toMatchObject({ id: 3, nombre: 'Funcional' });
  });

  it('rechaza con 404 una actividad que no existe', async () => {
    repo.findById.mockResolvedValue(null);

    await expect(actividadService.getById(9)).rejects.toMatchObject({ status: 404 });
  });
});

describe('actividadService.remove', () => {
  it('borra la actividad cuando existe', async () => {
    repo.findById.mockResolvedValue({ id: 3, ...actividadBasica } as never);

    await actividadService.remove(3);

    expect(repo.remove).toHaveBeenCalledWith(3);
  });

  it('rechaza con 404 una actividad que no existe y no borra nada', async () => {
    repo.findById.mockResolvedValue(null);

    const intento = actividadService.remove(9);

    await expect(intento).rejects.toMatchObject({ status: 404 });
    expect(repo.remove).not.toHaveBeenCalled();
  });
});
