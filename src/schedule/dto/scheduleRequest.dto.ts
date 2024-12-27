import { ApiProperty } from "@nestjs/swagger";
import { CreateScheduleDto } from "./schedule.dto";
import { CreateScheduleArriveDto, CreateScheduleStartDto } from "./schedule_info.dto";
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