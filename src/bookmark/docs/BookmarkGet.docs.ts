import { ApiProperty } from "@nestjs/swagger";

export class GetBookmarkDto {
  @ApiProperty({ example: '1', description: '찜 목록 ID' })
  id: number;

  @ApiProperty({ example: '서울뼈구이매운족발', description: '장소 명' })
  location: string;

  @ApiProperty({ example: '서울 동대문구 전농동 602-9', description: '주소' })
  address: string;

  @ApiProperty({ example: '127.051278756793', description: '위도' })
  latitude: string;

  @ApiProperty({ example: '37.5850349055577', description: '경도' })
  longitude: string;

  @ApiProperty({ example: '02-965-5838', description: '전화번호' })
  phone: string;
}