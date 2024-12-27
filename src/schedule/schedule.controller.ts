import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ScheduleService } from "./schedule.service";
import { ApiBearerAuth, ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from "@nestjs/swagger";
import { JwtAuthGuard } from "@root/auth/guards/jwt-auth.guard";
import { JwtPayload, User } from "@root/auth/decorator/auth.decorator";
import { CreateScheduleSuccess, ScheduleFailResponse, ScheduleNotFoundResponse } from "./docs/Schedule.docs";
import { CreateScheduleRequestDto } from "./dto/scheduleRequest.dto";
import { GetScheduleByIdResponseDto, GetScheduleResponseDto } from "./docs/ScheduleGet.Docs";

@ApiTags('Schedule')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('schedule')
export class ScheduleController {
  constructor(private readonly scheduleService: ScheduleService) {}

  @ApiOperation({
    summary: '일정 생성 API',
    description: '일정을 생성합니다.',
  })
  @ApiCreatedResponse({
    description: '일정 생성 성공',
    type: CreateScheduleSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: ScheduleFailResponse,
  })
  @Post('create')
  async createSchedule(
    @Body() body: CreateScheduleRequestDto,
    @User() user: JwtPayload,
  ) {
    const { scheduleDto, startDto, arriveDto, bucketDto, checkDto, friendDto } = body;
    const schedule = await this.scheduleService.createSchedule(
      scheduleDto, startDto, arriveDto, user.id, bucketDto, checkDto, friendDto
    )
    return { message: '일정 생성 성공', scheduleId: schedule };
  }

  @ApiOperation({
    summary: '일정 리스트 조회 API',
    description: '생성했거나 초대받은 일정들을 조회합니다.',
  })
  @ApiOkResponse({
    description: '일정 리스트 조회 성공',
    type: [GetScheduleResponseDto],
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: ScheduleFailResponse,
  })
  @Get()
  async getAllSchedule(@User() user: JwtPayload) {
    return this.scheduleService.getAllSchedule(user.id);
  }

  @ApiOperation({
    summary: '일정 상세 조회 API',
    description: '생성했거나 초대받은 일정의 상세 정보를 조회합니다.',
  })
  @ApiOkResponse({
    description: '일정 상세 조회 성공',
    type: GetScheduleByIdResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: ScheduleFailResponse,
  })
  @ApiNotFoundResponse({
    description: '해당 일정을 찾을 수 없습니다.',
    type: ScheduleNotFoundResponse,
  })
  @Get(':id')
  async getScheduleById(@Param('id') id: number, @User() user: JwtPayload) {
    return this.scheduleService.getScheduleById(id, user.id);
  }
}