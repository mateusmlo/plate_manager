export class ParkingEntryResponseDto {
  reservation: string;
}

export class ParkingHistoryItemDto {
  id: string;
  time: string;
  paid: boolean;
  left: boolean;
}
