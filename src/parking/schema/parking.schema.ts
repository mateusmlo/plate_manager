import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ParkingDocument = HydratedDocument<Parking>;

@Schema({ timestamps: true })
export class Parking {
  @Prop({ required: true, uppercase: true })
  plate: string;

  @Prop({ default: Date.now })
  entryTime: Date;

  @Prop({ type: Date, default: null })
  exitTime: Date | null;

  @Prop({ default: false })
  paid: boolean;

  @Prop({ default: false })
  left: boolean;
}

export const ParkingSchema = SchemaFactory.createForClass(Parking);
