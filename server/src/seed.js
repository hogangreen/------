import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('123456', 10);

  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: { username: 'admin', password, displayName: '管理员' },
  });

  await prisma.user.upsert({
    where: { username: 'staff' },
    update: {},
    create: { username: 'staff', password, displayName: '店员' },
  });

  console.log('Seed completed: 2 users created (admin/staff, password: 123456)');
}

main().catch(console.error).finally(() => prisma.$disconnect());
