import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { ParkingService } from './parking.service';
import { CreateParkingDto } from './dto/create-parking.dto';
import {
  ParkingEntryResponseDto,
  ParkingHistoryItemDto,
} from './dto/parking-response.dto';
import { PlateParamDto } from './dto/plate-param.dto';

@Controller('parking')
export class ParkingController {
  constructor(private readonly parkingService: ParkingService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createEntry(
    @Body() createParkingDto: CreateParkingDto,
  ): Promise<ParkingEntryResponseDto> {
    return this.parkingService.createEntry(createParkingDto);
  }

  @Put(':id/pay')
  @HttpCode(HttpStatus.NO_CONTENT)
  async pay(@Param('id') id: string): Promise<void> {
    await this.parkingService.pay(id);
  }

  @Put(':id/out')
  @HttpCode(HttpStatus.NO_CONTENT)
  async exit(@Param('id') id: string): Promise<void> {
    await this.parkingService.carExit(id);
  }

  @Get(':plate')
  async getHistory(
    @Param() { plate }: PlateParamDto,
  ): Promise<ParkingHistoryItemDto[]> {
    return this.parkingService.getHistory(plate);
  }
}
