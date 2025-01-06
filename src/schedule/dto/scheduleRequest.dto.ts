import { ApiProperty } from "@nestjs/swagger";
import { CreateScheduleDto, ScheduleImageDto, ScheduleReviewDto, UpdateScheduleDto } from "./schedule.dto";
import { CreateScheduleArriveDto, CreateScheduleStartDto, UpdateScheduleArriveDto, UpdateScheduleStartDto } from "./schedule_info.dto";
import { CreateScheduleBucketDto, CreateScheduleCheckDto } from "./schedule_lists.dto";

export class CreateScheduleRequestDto {
  @ApiProperty({ type: CreateScheduleDto })
  scheduleDto: CreateScheduleDto;

  @ApiProperty({ type: CreateScheduleStartDto })
  startDto: CreateScheduleStartDto;

  @ApiProperty({ type: CreateScheduleArriveDto })
  arriveDto: CreateScheduleArriveDto;

  @ApiProperty({
    type: [CreateScheduleBucketDto],
    required: false,
    example: [{ content: '한복 대여하기', type: 'bucket' }],
  })
  bucketDto?: CreateScheduleBucketDto[];

  @ApiProperty({
    type: [CreateScheduleCheckDto],
    required: false,
    example: [{ content: '보조배터리 준비하기', type: 'check' }],
  })
  checkDto?: CreateScheduleCheckDto[];

  @ApiProperty({
    type: [String],
    required: false,
    example: ['1efc198f-3f19-63e0-a884-ad84b8963c69'],
  })
  friendDto?: string[];
}

export class UpdateScheduleRequestDto {
  @ApiProperty({ type: UpdateScheduleDto })
  scheduleDto: UpdateScheduleDto;

  @ApiProperty({ type: UpdateScheduleStartDto })
  startDto: UpdateScheduleStartDto;

  @ApiProperty({ type: UpdateScheduleArriveDto })
  arriveDto: UpdateScheduleArriveDto;

  @ApiProperty({
    type: ScheduleReviewDto,
    required: false,
  })
  reviewDto?: ScheduleReviewDto;
  
  @ApiProperty({
    type: [CreateScheduleBucketDto],
    required: false,
  })
  bucketDto?: CreateScheduleBucketDto[];

  @ApiProperty({
    type: [CreateScheduleCheckDto],
    required: false,
  })
  checkDto?: CreateScheduleCheckDto[];
}