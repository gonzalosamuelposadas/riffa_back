"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Seeding database...');
    console.log('');
    const superAdminEmail = process.env.SUPER_ADMIN_EMAIL || 'superadmin@rifaapp.com';
    const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD || 'superadmin123';
    const hashedSuperAdminPassword = await bcryptjs_1.default.hash(superAdminPassword, 12);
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
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@rifa.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
    const hashedAdminPassword = await bcryptjs_1.default.hash(adminPassword, 12);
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
    }
    else {
        console.log(`[STORE] Already exists: ${store.name} (${store.slug})`);
    }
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
    const purchasesWithoutStore = await prisma.purchase.count({
        where: { storeId: null },
    });
    if (purchasesWithoutStore > 0) {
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
//# sourceMappingURL=seed.js.map