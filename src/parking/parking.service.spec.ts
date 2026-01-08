import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ParkingService } from './parking.service';
import { Parking } from './schema/parking.schema';

describe('ParkingService', () => {
  let service: ParkingService;

  const mockParkingRecord = {
    _id: '507f1f77bcf86cd799439011',
    plate: 'FAA-1234',
    entryTime: new Date('2024-01-01T10:00:00Z'),
    exitTime: null,
    paid: false,
    left: false,
    save: jest.fn(),
  };

  const mockParkingModel = {
    new: jest.fn().mockResolvedValue(mockParkingRecord),
    constructor: jest.fn().mockResolvedValue(mockParkingRecord),
    find: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    exec: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ParkingService,
        {
          provide: getModelToken(Parking.name),
          useValue: mockParkingModel,
        },
      ],
    }).compile();

    service = module.get<ParkingService>(ParkingService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createEntry', () => {
    it('should create a parking entry and return reservation', async () => {
      const saveMock = jest.fn().mockResolvedValue({
        _id: { toString: () => '507f1f77bcf86cd799439011' },
        plate: 'FAA-1234',
      });

      const mockModel = jest.fn().mockImplementation(() => ({
        save: saveMock,
      }));

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          ParkingService,
          {
            provide: getModelToken(Parking.name),
            useValue: mockModel,
          },
        ],
      }).compile();

      const testService = module.get<ParkingService>(ParkingService);
      const result = await testService.createEntry({ plate: 'FAA-1234' });

      expect(result).toEqual({ reservation: '507f1f77bcf86cd799439011' });
    });
  });

  describe('pay', () => {
    it('should mark parking as paid', async () => {
      const record = {
        ...mockParkingRecord,
        paid: false,
        save: jest.fn().mockResolvedValue(true),
      };

      mockParkingModel.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(record),
      });

      await service.pay('507f1f77bcf86cd799439011');

      expect(record.paid).toBe(true);
      expect(record.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if parking not found', async () => {
      mockParkingModel.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.pay('invalid-id')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException if already paid', async () => {
      const record = {
        ...mockParkingRecord,
        paid: true,
        save: jest.fn(),
      };

      mockParkingModel.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(record),
      });

      await expect(service.pay('507f1f77bcf86cd799439011')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('exit', () => {
    it('should mark parking as left when paid', async () => {
      const record = {
        ...mockParkingRecord,
        paid: true,
        left: false,
        save: jest.fn().mockResolvedValue(true),
      };

      mockParkingModel.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(record),
      });

      await service.carExit('507f1f77bcf86cd799439011');

      expect(record.left).toBe(true);
      expect(record.exitTime).toBeInstanceOf(Date);
      expect(record.save).toHaveBeenCalled();
    });

    it('should throw BadRequestException if not paid', async () => {
      const record = {
        ...mockParkingRecord,
        paid: false,
        left: false,
        save: jest.fn(),
      };

      mockParkingModel.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(record),
      });

      await expect(service.carExit('507f1f77bcf86cd799439011')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException if already left', async () => {
      const record = {
        ...mockParkingRecord,
        paid: true,
        left: true,
        save: jest.fn(),
      };

      mockParkingModel.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(record),
      });

      await expect(service.carExit('507f1f77bcf86cd799439011')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('getHistory', () => {
    it('should return parking history for a plate', async () => {
      const now = new Date();
      const entryTime = new Date(now.getTime() - 25 * 60 * 1000);

      const records = [
        {
          _id: { toString: () => '507f1f77bcf86cd799439011' },
          plate: 'FAA-1234',
          entryTime,
          exitTime: null,
          paid: true,
          left: false,
        },
      ];

      mockParkingModel.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(records),
        }),
      });

      const result = await service.getHistory('FAA-1234');

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('507f1f77bcf86cd799439011');
      expect(result[0].paid).toBe(true);
      expect(result[0].left).toBe(false);
    });

    it('should normalize plate to uppercase', async () => {
      mockParkingModel.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue([]),
        }),
      });

      await service.getHistory('faa-1234');

      expect(mockParkingModel.find).toHaveBeenCalledWith({ plate: 'FAA-1234' });
    });
  });
});
