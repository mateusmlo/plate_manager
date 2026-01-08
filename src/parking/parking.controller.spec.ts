import { Test, TestingModule } from '@nestjs/testing';
import { ParkingController } from './parking.controller';
import { ParkingService } from './parking.service';

describe('ParkingController', () => {
  let controller: ParkingController;
  let service: ParkingService;

  const mockParkingService = {
    createEntry: jest.fn(),
    pay: jest.fn(),
    carExit: jest.fn(),
    getHistory: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ParkingController],
      providers: [
        {
          provide: ParkingService,
          useValue: mockParkingService,
        },
      ],
    }).compile();

    controller = module.get<ParkingController>(ParkingController);
    service = module.get<ParkingService>(ParkingService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createEntry', () => {
    it('should create parking entry and return reservation', async () => {
      const expectedResult = { reservation: '507f1f77bcf86cd799439011' };
      mockParkingService.createEntry.mockResolvedValue(expectedResult);

      const result = await controller.createEntry({ plate: 'FAA-1234' });

      expect(result).toEqual(expectedResult);
      expect(service.createEntry).toHaveBeenCalledWith({ plate: 'FAA-1234' });
    });
  });

  describe('pay', () => {
    it('should call service pay method', async () => {
      mockParkingService.pay.mockResolvedValue(undefined);

      await controller.pay('507f1f77bcf86cd799439011');

      expect(service.pay).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
    });
  });

  describe('exit', () => {
    it('should call service exit method', async () => {
      mockParkingService.carExit.mockResolvedValue(undefined);

      await controller.exit('507f1f77bcf86cd799439011');

      expect(service.carExit).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
    });
  });

  describe('getHistory', () => {
    it('should return parking history', async () => {
      const expectedHistory = [
        { id: '42', time: '25 minutes', paid: true, left: false },
      ];
      mockParkingService.getHistory.mockResolvedValue(expectedHistory);

      const result = await controller.getHistory({ plate: 'FAA-1234' });

      expect(result).toEqual(expectedHistory);
      expect(service.getHistory).toHaveBeenCalledWith('FAA-1234');
    });
  });
});
