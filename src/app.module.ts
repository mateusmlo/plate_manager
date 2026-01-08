import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ParkingModule } from './parking/parking.module';
import { HealthModule } from './health/health.module';
import { MongooseConfigFactory } from './config/mongoose.config';

@Module({
  imports: [
    MongooseModule.forRootAsync({ useClass: MongooseConfigFactory }),
    ParkingModule,
    HealthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
