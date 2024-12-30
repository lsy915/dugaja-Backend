import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class CreateScheduleDto {
  @ApiProperty({
    description: '일정 제목',
    example: '광화문 여행'
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: '지역',
    example: '광화문'
  })
  @IsString()
  @IsNotEmpty()
  location: string;
}

export class UpdateScheduleDto {
  @ApiProperty({
    description: '일정 제목',
    example: '경복궁 여행'
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: '지역',
    example: '경복궁'
  })
  @IsString()
  @IsNotEmpty()
  location: string;
}

export class ScheduleReviewDto {
  @ApiProperty({
    description: '한줄 후기',
    example: '정말 재미써따.'
  })
  @IsString()
  review?: string;
}

export class AddFriendsInScheduleDto {
  @ApiProperty({
    type: [String],
    example: ['1efc198f-3f19-63e0-a884-ad84b8963c69'],
  })
  friends: string[];
}