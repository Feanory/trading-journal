import { ConflictException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UsersService } from './users.service.js';

describe('UsersService', () => {
  let service: UsersService;

  const prisma = {
    user: { findUnique: vi.fn(), create: vi.fn(), update: vi.fn() },
  };
  const user = {
    id: '0193b2c4-0000-7f80-9a1b-2c3d4e5f6a7b',
    email: 'denys@test.dev',
    createdAt: new Date('2026-12-22T10:00:00Z'),
  };
  const publicFields = { id: true, email: true, createdAt: true };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module = await Test.createTestingModule({
      providers: [UsersService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get(UsersService);
  });

  it('findById asks only for the public fields', async () => {
    prisma.user.findUnique.mockResolvedValue(user);

    await expect(service.findById(user.id)).resolves.toEqual(user);
    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: user.id },
      select: publicFields,
    });
  });

  it('findCredentials keeps the hash apart from the user', async () => {
    prisma.user.findUnique.mockResolvedValue({ ...user, passwordHash: 'hash' });

    await expect(service.findCredentials(user.email)).resolves.toEqual({
      user,
      passwordHash: 'hash',
    });
  });

  it('findCredentials returns null for an unknown email', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(service.findCredentials('no@test.dev')).resolves.toBeNull();
  });

  it('create saves the hash but does not return it', async () => {
    prisma.user.create.mockResolvedValue(user);

    await expect(service.create(user.email, 'hash')).resolves.toEqual(user);
    expect(prisma.user.create).toHaveBeenCalledWith({
      data: { email: user.email, passwordHash: 'hash' },
      select: publicFields,
    });
  });

  it('create turns P2002 into ConflictException', async () => {
    prisma.user.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
        code: 'P2002',
        clientVersion: 'test',
      }),
    );

    await expect(service.create(user.email, 'hash')).rejects.toThrow(
      ConflictException,
    );
  });

  it('create passes other errors through unchanged', async () => {
    const dbDown = new Error('db down');
    prisma.user.create.mockRejectedValue(dbDown);

    await expect(service.create(user.email, 'hash')).rejects.toBe(dbDown);
  });

  it('updatePassword changes only the hash of this user', async () => {
    await service.updatePassword(user.id, 'new-hash');

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: user.id },
      data: { passwordHash: 'new-hash' },
    });
  });
});
