import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class CreateScheduleLocationDto {
  @ApiProperty({
    description: '장소 명',
    example: '서울뼈구이매운족발',
  })
  @IsString()
  @IsNotEmpty()
  location: string;

  @ApiProperty({
    description: '주소',
    example: '서울 동대문구 전농동 602-9',
  })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({
    description: '위도',
    example: '127.051278756793',
  })
  @IsString()
  @IsNotEmpty()
  latitude: string;

  @ApiProperty({
    description: '경도',
    example: '37.5850349055577',
  })
  @IsString()
  @IsNotEmpty()
  longitude: string;

  @ApiProperty({
    description: '전화번호',
    example: '02-965-5838',
  })
  @IsString()
  @IsNotEmpty()
  phone: string;
}