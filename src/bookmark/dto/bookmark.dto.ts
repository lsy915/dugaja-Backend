import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateBookmarkDto {
  @ApiProperty({
    description: '장소명',
    example: '경복궁'
  })
  @IsString()
  @IsNotEmpty()
  location: string;

  @ApiProperty({
    description: '주소',
    example: '서울특별시 종로구 사직로 161'
  })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({
    description: '위도',
    example: '37.57759977489604'
  })
  @IsString()
  @IsNotEmpty()
  latitude: string;

  @ApiProperty({
    description: '경도',
    example: '126.97690579697816'
  })
  @IsString()
  @IsNotEmpty()
  longitude: string;
}