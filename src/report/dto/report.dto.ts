import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class CreateReportDto {
  @ApiProperty({
    description: '신고사유',
    example: '쓸모있는 내용이 없고 검색어 주작함'
  })
  @IsString()
  @IsNotEmpty()
  reason: string;
}