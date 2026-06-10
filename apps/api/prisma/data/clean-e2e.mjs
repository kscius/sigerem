// One-off: remove leftover E2E/test artifacts created by Playwright/API tests
// against the live demo database so the seed data stays presentable.
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const reportes = await prisma.reporteCiudadano.deleteMany({
    where: { descripcion: { contains: 'e2e', mode: 'insensitive' } },
  });

  const necesidades = await prisma.necesidad.deleteMany({
    where: {
      OR: [
        { titulo: { contains: 'E2E', mode: 'insensitive' } },
        { titulo: { contains: 'Test API', mode: 'insensitive' } },
        { descripcion: { contains: 'flujo e2e', mode: 'insensitive' } },
      ],
    },
  });

  // Only delete test programas that have no expedientes (Restrict FK).
  const testProgramas = await prisma.programa.findMany({
    where: {
      OR: [
        { nombre: { contains: 'E2E', mode: 'insensitive' } },
        { descripcion: { contains: 'creado por e2e', mode: 'insensitive' } },
      ],
    },
    select: { id: true, nombre: true, _count: { select: { expedientes: true } } },
  });
  let progDeleted = 0;
  const progSkipped = [];
  for (const p of testProgramas) {
    if (p._count.expedientes > 0) {
      progSkipped.push(p.nombre);
      continue;
    }
    await prisma.programa.delete({ where: { id: p.id } });
    progDeleted++;
  }

  // Delete test users (no active asesor assignments -> Restrict safe).
  const testUsers = await prisma.usuario.findMany({
    where: { email: { contains: '@test.gob.mx', mode: 'insensitive' } },
    select: { id: true, email: true, _count: { select: { asignacionesAsesor: true } } },
  });
  let userDeleted = 0;
  const userSkipped = [];
  for (const u of testUsers) {
    if (u._count.asignacionesAsesor > 0) {
      userSkipped.push(u.email);
      continue;
    }
    await prisma.usuario.delete({ where: { id: u.id } });
    userDeleted++;
  }

  console.log(`Reportes e2e eliminados: ${reportes.count}`);
  console.log(`Necesidades e2e eliminadas: ${necesidades.count}`);
  console.log(`Programas e2e eliminados: ${progDeleted}${progSkipped.length ? ` (omitidos por expedientes: ${progSkipped.join(', ')})` : ''}`);
  console.log(`Usuarios e2e eliminados: ${userDeleted}${userSkipped.length ? ` (omitidos: ${userSkipped.join(', ')})` : ''}`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
