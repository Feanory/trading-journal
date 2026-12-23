import { Test } from '@nestjs/testing';
import { TradesController } from './trades.controller.js';
import { TradesService } from './trades.service.js';

// The controller only speaks HTTP and calls the service, so these tests
// check that each route passes the user id and its input to the right service method.
describe('TradesController', () => {
  let controller: TradesController;

  const service = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  const id = '0193b2c4-5d6e-7f80-9a1b-2c3d4e5f6a7b';

  const user = {
    id: '0193b2c4-0000-7f80-9a1b-2c3d4e5f6a7b',
    email: 'denys@test.dev',
    createdAt: new Date('2026-12-22T10:00:00Z'),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module = await Test.createTestingModule({
      controllers: [TradesController],
      providers: [{ provide: TradesService, useValue: service }],
    }).compile();

    controller = module.get(TradesController);
  });

  it('findAll passes the query to the service', async () => {
    const page = { items: [], nextCursor: undefined };
    service.findAll.mockResolvedValue(page);

    await expect(controller.findAll(user, { limit: 20 })).resolves.toEqual(
      page,
    );
    expect(service.findAll).toHaveBeenCalledWith(user.id, { limit: 20 });
  });

  it('findOne passes the id', async () => {
    service.findOne.mockResolvedValue({ id });

    await expect(controller.findOne(user, id)).resolves.toEqual({ id });
    expect(service.findOne).toHaveBeenCalledWith(user.id, id);
  });

  it('update passes the id and the changes', async () => {
    service.update.mockResolvedValue({ id, notes: 'x' });

    await controller.update(user, id, { notes: 'x' });
    expect(service.update).toHaveBeenCalledWith(user.id, id, { notes: 'x' });
  });

  it('remove passes the id', async () => {
    service.remove.mockResolvedValue({ id });

    await controller.remove(user, id);
    expect(service.remove).toHaveBeenCalledWith(user.id, id);
  });
});
