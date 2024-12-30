import { ApiProperty } from "@nestjs/swagger";
import { IsIn, IsNotEmpty, IsString } from "class-validator";

export class CreateScheduleBucketDto {
  @ApiProperty({
    description: '내용',
    example: '한복 대여해서 입기'
  })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({
    description: '버킷 리스트, 준비물 체크 리스트 설정 (bucket, check)',
    example: 'bucket',
    enum: ['bucket', 'check']
  })
  @IsString()
  @IsIn(['bucket', 'check'])
  @IsNotEmpty()
  type: string;
}

export class CreateScheduleCheckDto {
  @ApiProperty({
    description: '내용',
    example: '보조배터리'
  })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({
    description: '버킷 리스트, 준비물 체크 리스트 설정 (bucket, check)',
    example: 'check',
    enum: ['bucket', 'check']
  })
  @IsString()
  @IsIn(['bucket', 'check'])
  @IsNotEmpty()
  type: string;
}

export class UpdateScheduleListsDto {
  @ApiProperty({
    description: '내용 (버킷, 체크리스트)',
    example: '근처 맛집 찾기 | 정신 챙기기'
  })
  @IsString()
  @IsNotEmpty()
  content: string;
}