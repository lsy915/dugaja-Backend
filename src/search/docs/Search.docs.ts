import { ApiProperty } from "@nestjs/swagger";

export class GetSearchDto {
  @ApiProperty({ example: '서울역', description: '검색 미리보기' })
  AREA_NM: string;
}