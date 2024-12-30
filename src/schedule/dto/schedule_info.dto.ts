import { ApiProperty } from "@nestjs/swagger";
import { IsIn, IsNotEmpty, IsString } from "class-validator";

export class CreateScheduleStartDto {
  @ApiProperty({
    description: '날짜/시간',
    example: '2024-12-26T00:00:00',
  })
  @IsNotEmpty()
  date: Date;

  @ApiProperty({
    description: '출발지',
    example: '화정 고속 버스 터미널'
  })
  @IsString()
  @IsNotEmpty()
  start: string;

  @ApiProperty({
    description: '도착지',
    example: '서울 고속 버스 터미널'
  })
  @IsString()
  @IsNotEmpty()
  arrive: string;

  @ApiProperty({
    description: '교통 수단',
    example: '고속 버스'
  })
  @IsString()
  @IsNotEmpty()
  vehicle: string;

  @ApiProperty({
    description: '기타사항(필수작성 사항X)',
    example: '늦지않기'
  })
  @IsString()
  etc: string;

  @ApiProperty({
    description: '출발/도착 설정 (start, arrive)',
    example: 'start',
    enum: ['start', 'arrive']
  })
  @IsString()
  @IsIn(['start', 'arrive'])
  @IsNotEmpty()
  type: string;
}

export class CreateScheduleArriveDto {
  @ApiProperty({
    description: '날짜/시간',
    example: '2024-12-28T00:00:00',
  })
  @IsNotEmpty()
  date: Date;

  @ApiProperty({
    description: '출발지',
    example: '서울 고속 버스 터미널'
  })
  @IsString()
  @IsNotEmpty()
  start: string;

  @ApiProperty({
    description: '도착지',
    example: '화정 고속 버스 터미널'
  })
  @IsString()
  @IsNotEmpty()
  arrive: string;

  @ApiProperty({
    description: '교통 수단',
    example: '고속 버스'
  })
  @IsString()
  @IsNotEmpty()
  vehicle: string;

  @ApiProperty({
    description: '기타사항(필수작성 사항X)',
    example: '집으로 가즈아'
  })
  @IsString()
  etc: string;

  @ApiProperty({
    description: '출발/도착 설정 (start, arrive)',
    example: 'arrive',
    enum: ['start', 'arrive']
  })
  @IsString()
  @IsIn(['start', 'arrive'])
  @IsNotEmpty()
  type: string;
}

export class UpdateScheduleStartDto {
  @ApiProperty({
    description: '날짜/시간',
    example: '2024-12-27T00:00:00',
  })
  @IsNotEmpty()
  date: Date;

  @ApiProperty({
    description: '출발지',
    example: '대화역'
  })
  @IsString()
  @IsNotEmpty()
  start: string;

  @ApiProperty({
    description: '도착지',
    example: '경복궁역'
  })
  @IsString()
  @IsNotEmpty()
  arrive: string;

  @ApiProperty({
    description: '교통 수단',
    example: '지하철(3호선)'
  })
  @IsString()
  @IsNotEmpty()
  vehicle: string;

  @ApiProperty({
    description: '기타사항(필수작성 사항X)',
    example: '늦지않기'
  })
  @IsString()
  etc: string;

  @ApiProperty({
    description: '출발/도착 설정 (start, arrive)',
    example: 'start',
    enum: ['start', 'arrive']
  })
  @IsString()
  @IsIn(['start', 'arrive'])
  @IsNotEmpty()
  type: string;
}

export class UpdateScheduleArriveDto {
  @ApiProperty({
    description: '날짜/시간',
    example: '2024-12-29T00:00:00',
  })
  @IsNotEmpty()
  date: Date;

  @ApiProperty({
    description: '출발지',
    example: '경복궁역'
  })
  @IsString()
  @IsNotEmpty()
  start: string;

  @ApiProperty({
    description: '도착지',
    example: '대화역'
  })
  @IsString()
  @IsNotEmpty()
  arrive: string;

  @ApiProperty({
    description: '교통 수단',
    example: '지하철(3호선)'
  })
  @IsString()
  @IsNotEmpty()
  vehicle: string;

  @ApiProperty({
    description: '기타사항(필수작성 사항X)',
    example: '집으로 가즈아'
  })
  @IsString()
  etc: string;

  @ApiProperty({
    description: '출발/도착 설정 (start, arrive)',
    example: 'arrive',
    enum: ['start', 'arrive']
  })
  @IsString()
  @IsIn(['start', 'arrive'])
  @IsNotEmpty()
  type: string;
}