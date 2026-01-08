import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Parking, ParkingDocument } from './schema/parking.schema';
import { CreateParkingDto } from './dto/create-parking.dto';
import {
  ParkingEntryResponseDto,
  ParkingHistoryItemDto,
} from './dto/parking-response.dto';

@Injectable()
export class ParkingService {
  constructor(
    @InjectModel(Parking.name) private parkingModel: Model<ParkingDocument>,
  ) {}

  async createEntry(
    createParkingDto: CreateParkingDto,
  ): Promise<ParkingEntryResponseDto> {
    const isAlreadyParked = await this.parkingModel
      .findOne({
        plate: createParkingDto.plate,
        $or: [{ paid: false }, { left: false }],
      })
      .exec();

    if (isAlreadyParked) {
      throw new BadRequestException('Vehicle is already parked');
    }

    const parking = new this.parkingModel({
      plate: createParkingDto.plate,
    });

    const parkRegister = await parking.save();

    return { parkingId: parkRegister._id.toString() };
  }

  async pay(id: string): Promise<void> {
    const parking = await this.findByIdOrFail(id);

    if (parking.paid) {
      throw new BadRequestException('Parking fee already paid');
    }

    parking.paid = true;
    await parking.save();
  }

  async carExit(id: string): Promise<void> {
    const parking = await this.findByIdOrFail(id);

    if (!parking.paid) {
      throw new BadRequestException('Payment required before exit');
    }

    if (parking.left) {
      throw new BadRequestException('Vehicle already left');
    }

    parking.left = true;
    parking.exitTime = new Date();

    await parking.save();
  }

  async getHistory(plate: string): Promise<ParkingHistoryItemDto[]> {
    const normalizedPlate = plate.toUpperCase();

    const records = await this.parkingModel
      .find({ plate: normalizedPlate })
      .sort({ entryTime: -1 })
      .exec();

    return records.map((record) => ({
      id: record._id.toString(),
      time: this.calculateTime(record.entryTime, record.exitTime),
      paid: record.paid,
      left: record.left,
    }));
  }

  private async findByIdOrFail(id: string): Promise<ParkingDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid parking ID format');
    }

    const parking = await this.parkingModel.findById(id).exec();

    if (!parking) {
      throw new NotFoundException('Parking record not found');
    }

    return parking;
  }

  private calculateTime(entryTime: Date, exitTime: Date | null): string {
    const end = exitTime || new Date();
    const diffMs = end.getTime() - entryTime.getTime();
    const diffMinutes = Math.floor(diffMs / 60000);

    if (diffMinutes < 60) {
      return `${diffMinutes} minutes`;
    }

    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;

    if (minutes === 0) {
      return `${hours} hours`;
    }

    return `Parked for ${hours}:${minutes} hours`;
  }
}
