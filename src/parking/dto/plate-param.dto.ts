import { Transform } from 'class-transformer';
import { Matches } from 'class-validator';

export class PlateParamDto {
  @Transform(({ value }) => String(value).toUpperCase(), {
    toClassOnly: true,
  })
  @Matches(/^[A-Z]{3}-\d{4}$/, {
    message: 'Plate must follow the format AAA-9999',
  })
  plate: string;
}
