import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { RafflesModule } from './raffles/raffles.module';
import { PurchasesModule } from './purchases/purchases.module';
import { UsersModule } from './users/users.module';
import { MailModule } from './mail/mail.module';
import { StoresModule } from './stores/stores.module';
import { SuperAdminModule } from './super-admin/super-admin.module';
import { ProductsModule } from './products/products.module';
import { CategoriesModule } from './categories/categories.module';
import { ReservationsModule } from './reservations/reservations.module';
import { ReviewsModule } from './reviews/reviews.module';
import { UploadModule } from './upload/upload.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    StoresModule,
    SuperAdminModule,
    RafflesModule,
    PurchasesModule,
    UsersModule,
    MailModule,
    ProductsModule,
    CategoriesModule,
    ReservationsModule,
    ReviewsModule,
    UploadModule,
  ],
})
export class AppModule {}
