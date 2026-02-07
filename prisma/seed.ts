import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');
  console.log('');

  // ==================== SUPER ADMIN ====================
  const superAdminEmail = process.env.SUPER_ADMIN_EMAIL || 'superadmin@rifaapp.com';
  const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD || 'superadmin123';
  const hashedSuperAdminPassword = await bcrypt.hash(superAdminPassword, 12);

  const superAdmin = await prisma.user.upsert({
    where: { email: superAdminEmail },
    update: {
      role: 'SUPER_ADMIN',
    },
    create: {
      email: superAdminEmail,
      password: hashedSuperAdminPassword,
      name: 'Super Administrador',
      role: 'SUPER_ADMIN',
    },
  });

  console.log(`[SUPER_ADMIN] Created/Updated: ${superAdmin.email}`);

  // ==================== ADMIN (Vendedor) ====================
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@rifa.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  const hashedAdminPassword = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      password: hashedAdminPassword,
      name: 'Administrador Demo',
      role: 'ADMIN',
    },
  });

  console.log(`[ADMIN] Created/Updated: ${admin.email}`);

  // ==================== TIENDA PARA EL ADMIN ====================
  const storeSlug = 'tienda-demo';

  let store = await prisma.store.findUnique({
    where: { slug: storeSlug },
  });

  if (!store) {
    store = await prisma.store.create({
      data: {
        name: 'Tienda Demo',
        slug: storeSlug,
        description: 'Esta es una tienda de demostración para rifas',
        ownerId: admin.id,
        isActive: true,
      },
    });
    console.log(`[STORE] Created: ${store.name} (${store.slug})`);
  } else {
    console.log(`[STORE] Already exists: ${store.name} (${store.slug})`);
  }

  // ==================== MIGRAR RIFAS SIN TIENDA ====================
  const rafflesWithoutStore = await prisma.raffle.count({
    where: { storeId: null },
  });

  if (rafflesWithoutStore > 0) {
    await prisma.raffle.updateMany({
      where: { storeId: null },
      data: { storeId: store.id },
    });
    console.log(`[MIGRATION] ${rafflesWithoutStore} rifas asignadas a ${store.name}`);
  }

  // ==================== MIGRAR COMPRAS SIN TIENDA ====================
  const purchasesWithoutStore = await prisma.purchase.count({
    where: { storeId: null },
  });

  if (purchasesWithoutStore > 0) {
    // Actualizar compras basándose en la tienda de su rifa
    const purchasesToMigrate = await prisma.purchase.findMany({
      where: { storeId: null },
      select: { id: true, raffle: { select: { storeId: true } } },
    });

    for (const purchase of purchasesToMigrate) {
      if (purchase.raffle.storeId) {
        await prisma.purchase.update({
          where: { id: purchase.id },
          data: { storeId: purchase.raffle.storeId },
        });
      }
    }
    console.log(`[MIGRATION] ${purchasesWithoutStore} compras actualizadas con storeId`);
  }

  // ==================== RESUMEN ====================
  console.log('');
  console.log('='.repeat(60));
  console.log('                    SEEDING COMPLETE!');
  console.log('='.repeat(60));
  console.log('');
  console.log('SUPER ADMIN (Plataforma):');
  console.log(`  Email: ${superAdminEmail}`);
  console.log(`  Password: ${superAdminPassword}`);
  console.log(`  Dashboard: /super-admin`);
  console.log('');
  console.log('ADMIN (Vendedor Demo):');
  console.log(`  Email: ${adminEmail}`);
  console.log(`  Password: ${adminPassword}`);
  console.log(`  Tienda: ${store.name}`);
  console.log(`  URL pública: /tienda/${store.slug}`);
  console.log(`  Dashboard: /admin`);
  console.log('');
  console.log('='.repeat(60));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
