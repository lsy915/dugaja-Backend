import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Request, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { ScheduleService } from "./schedule.service";
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse, getSchemaPath } from "@nestjs/swagger";
import { JwtAuthGuard } from "@root/auth/guards/jwt-auth.guard";
import { JwtPayload, User } from "@root/auth/decorator/auth.decorator";
import { AddFriendsScheduleSuccess, BucketScheduleSuccess, CheckScheduleSuccess, CreateScheduleSuccess, DeleteFriendsScheduleSuccess, DeleteScheduleListSuccess, DeleteScheduleLocationSuccess, DeleteScheduleSuccess, LocationScheduleSuccess, ScheduleFailResponse, ScheduleNotFoundResponse, UpdateScheduleListsisCheckedSuccess, UpdateScheduleListsSuccess, UpdateScheduleSuccess } from "./docs/Schedule.docs";
import { CreateScheduleRequestDto, UpdateScheduleRequestDto } from "./dto/scheduleRequest.dto";
import { GetScheduleByIdResponseDto, GetScheduleResponseDto } from "./docs/ScheduleGet.Docs";
import { CreateScheduleBucketDto, CreateScheduleCheckDto, UpdateScheduleListsDto } from "./dto/schedule_lists.dto";
import { AddFriendsInScheduleDto, ScheduleImageDto } from "./dto/schedule.dto";
import { CreateScheduleLocationDto } from "./dto/schedule_location.dto";
import { FileInterceptor } from "@nestjs/platform-express";
import { ScheduleGuard } from "./guard/schedule.guard";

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

  @ApiOperation({
    summary: '일정 수정 API',
    description: '일정을 수정합니다.(생성자/초대된 친구)',
  })
  @ApiOkResponse({
    description: '일정 수정 성공',
    type: UpdateScheduleSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: ScheduleFailResponse,
  })
  @ApiNotFoundResponse({
    description: '해당 일정을 찾을 수 없습니다.',
    type: ScheduleNotFoundResponse,
  })
  @UseGuards(ScheduleGuard)
  @Put(':id')
  async updateSchedule(
    @Param('id') scheduleId: number,
    @Request() req,
    @Body() dto: UpdateScheduleRequestDto,
  ) {
    const { scheduleDto, startDto, arriveDto, reviewDto, bucketDto, checkDto } = dto;
    const schedule = await this.scheduleService.updateSchedule(
      req.schedule.id,
      scheduleDto,
      startDto,
      arriveDto,
      reviewDto,
      bucketDto,
      checkDto,
    );
    return { message: '일정ID, 성공여부',schedule };
  }

  @ApiOperation({
    summary: '이미지 업로드 API',
    description: '이미지를 업로드 합니다.(생성자/초대된 친구)',
  })
  @ApiOkResponse({
    description: '이미지 업로드 성공',
    type: UpdateScheduleSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: ScheduleFailResponse,
  })
  @ApiNotFoundResponse({
    description: '해당 일정을 찾을 수 없습니다.',
    type: ScheduleNotFoundResponse,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: '이미지 업로드 데이터',
    type: ScheduleImageDto,
  })
  @UseInterceptors(FileInterceptor('image'))
  @UseGuards(ScheduleGuard)
  @Put(':scheduleId/image')
  async uploadScheduleImage(
    @Param('scheduleId') scheduleId: number,
    @Request() req,
    @UploadedFile() image: Express.Multer.File,
  ) {
    const schedule = await this.scheduleService.uploadScheduleImage(
      req.schedule.id,
      image,
    )
    return { message: '이미지 업로드 성공', schedule };
  }

  @ApiOperation({
    summary: '일정-버킷리스트 추가 API',
    description: '버킷리스트를 추가합니다.(생성자/초대된 친구)',
  })
  @ApiOkResponse({
    description: '버킷리스트 추가 성공',
    type: BucketScheduleSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: ScheduleFailResponse,
  })
  @ApiNotFoundResponse({
    description: '해당 일정을 찾을 수 없습니다.',
    type: ScheduleNotFoundResponse,
  })
  @UseGuards(ScheduleGuard)
  @Post(':id/bucket')
  async addBucket(
    @Param('id') scheduleId: number,
    @Body() dto: CreateScheduleBucketDto,
    @Request() req,
  ) {
    const bucket = await this.scheduleService.addBucket(req.schedule.id, dto);
    return { message: '버킷 리스트 생성 성공', bucket };
  }

  @ApiOperation({
    summary: '일정-체크리스트 추가 API',
    description: '체크리스트를 추가합니다.(생성자/초대된 친구)',
  })
  @ApiOkResponse({
    description: '체크리스트 추가 성공',
    type: CheckScheduleSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: ScheduleFailResponse,
  })
  @ApiNotFoundResponse({
    description: '해당 일정을 찾을 수 없습니다.',
    type: ScheduleNotFoundResponse,
  })
  @UseGuards(ScheduleGuard)
  @Post(':id/check')
  async addCheck(
    @Param('id') scheduleId: number,
    @Request() req,
    @Body() dto: CreateScheduleCheckDto,
  ) {
    const check = await this.scheduleService.addCheck(req.schedule.id, dto);
    return { message: '체크 리스트 생성 성공', check };
  }

  @ApiOperation({
    summary: '일정-리스트 수정 API',
    description: '리스트를 수정합니다.(생성자/초대된 친구)',
  })
  @ApiOkResponse({
    description: '리스트 수정 성공',
    type: UpdateScheduleListsSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: ScheduleFailResponse,
  })
  @ApiNotFoundResponse({
    description: '해당 일정을 찾을 수 없습니다.',
    type: ScheduleNotFoundResponse,
  })
  @UseGuards(ScheduleGuard)
  @Put(':scheduleId/:listsId')
  async updateLists(
    @Param('scheduleId') scheduleId: number,
    @Param('listsId') listsId: number,
    @Request() req,
    @Body() dto: UpdateScheduleListsDto,
  ) {
    const updatedLists = await this.scheduleService.updateLists(listsId, req.schedule.id, dto);
    return { message: '리스트 수정 성공', updatedLists };
  }

  @ApiOperation({
    summary: '일정-리스트 활성화/비활성화 API',
    description: '리스트의 활성화/비활성화 여부를 정합니다.(생성자/초대된 친구)',
  })
  @ApiOkResponse({
    description: '활성화/비활성화 성공',
    type: UpdateScheduleListsisCheckedSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: ScheduleFailResponse,
  })
  @ApiNotFoundResponse({
    description: '해당 일정을 찾을 수 없습니다.',
    type: ScheduleNotFoundResponse,
  })
  @Put(':scheduleId/:listsId/checked')
  async checkedList(
    @Param('scheduleId') scheduleId: number,
    @Param('listsId') listsId: number,
    @User() user: JwtPayload,
  ) {
    const isChecked = await this.scheduleService.checkedList(listsId, scheduleId, user.id);
    return { message: '활성화 여부', isChecked };
  }

  @ApiOperation({
    summary: '일정-리스트 삭제 API',
    description: '리스트를 삭제합니다.(생성자/초대된 친구)',
  })
  @ApiOkResponse({
    description: '리스트 삭제 성공',
    type: DeleteScheduleListSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: ScheduleFailResponse,
  })
  @ApiNotFoundResponse({
    description: '해당 일정을 찾을 수 없습니다.',
    type: ScheduleNotFoundResponse,
  })
  @Delete(':scheduleId/:listsId')
  async deleteList(
    @Param('scheduleId') scheduleId: number,
    @Param('listsId') listsId: number,
    @User() user: JwtPayload,
  ) {
    const deletedList = await this.scheduleService.deleteList(listsId, scheduleId, user.id);
    return { message: '리스트 삭제 성공', deletedList };
  }

  @ApiOperation({
    summary: '일정-장소 추가 API',
    description: '장소를 추가합니다.(생성자/초대된 친구)',
  })
  @ApiOkResponse({
    description: '장소 추가 성공',
    type: LocationScheduleSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: ScheduleFailResponse,
  })
  @ApiNotFoundResponse({
    description: '해당 일정을 찾을 수 없습니다.',
    type: ScheduleNotFoundResponse,
  })
  @Post(':scheduleId/location')
  async addLocation(
    @Param('scheduleId') scheduleId: number,
    @User() user: JwtPayload,
    @Body() dto: CreateScheduleLocationDto,
  ) {
    const location = await this.scheduleService.addLocation(scheduleId, user.id, dto);
    return { message: '장소 추가 성공', location };
  }

  @ApiOperation({
    summary: '일정-장소 삭제 API',
    description: '장소를 삭제합니다.(생성자/초대된 친구)',
  })
  @ApiOkResponse({
    description: '장소 삭제 성공',
    type: DeleteScheduleLocationSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: ScheduleFailResponse,
  })
  @ApiNotFoundResponse({
    description: '해당 일정을 찾을 수 없습니다.',
    type: ScheduleNotFoundResponse,
  })
  @Delete('location/:scheduleId/:locationId')
  async deleteLocation(
    @Param('scheduleId') scheduleId: number,
    @Param('locationId') locationId: number,
    @User() user: JwtPayload,
  ) {
    const location = await this.scheduleService.deleteLocation(scheduleId, locationId, user.id);
    return { message: '장소 삭제 성공', location };
  }

  @ApiOperation({
    summary: '일정-친구 초대 API',
    description: '일정에 친구를 초대하여 일정을 공유합니다.(생성자/초대된 친구)',
  })
  @ApiOkResponse({
    description: '친구 초대 성공',
    type: AddFriendsScheduleSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: ScheduleFailResponse,
  })
  @ApiNotFoundResponse({
    description: '해당 일정을 찾을 수 없습니다.',
    type: ScheduleNotFoundResponse,
  })
  @Patch(':id/friends')
  async addFriendsInSchedule(
    @Param('id') scheduleId: number,
    @User() user: JwtPayload,
    @Body() friendIds: AddFriendsInScheduleDto,
  ) {
    const addFriends = await this.scheduleService.addFriendsInSchedule(scheduleId, user.id, friendIds.friends);
    return { message: '친구 초대 성공', addFriends };
  }

  @ApiOperation({
    summary: '일정-친구 삭제 API',
    description: '공유한 일정에서 친구를 삭제합니다.(생성자)',
  })
  @ApiOkResponse({
    description: '친구 삭제 성공',
    type: DeleteFriendsScheduleSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: ScheduleFailResponse,
  })
  @ApiNotFoundResponse({
    description: '해당 일정을 찾을 수 없습니다.',
    type: ScheduleNotFoundResponse,
  })
  @Delete(':scheduleId/:friendId')
  async deleteFriendInSchedule(
    @Param('scheduleId') scheduleId: number,
    @Param('friendId') friendId: string,
    @User() user: JwtPayload,
  ) {
    const deleteFriend = await this.scheduleService.deleteFriendInSchedule(scheduleId, user.id, friendId);
    return { message: '일정에서 친구를 제거 성공', friendId: deleteFriend.friendId, friendName: deleteFriend.friendName };
  }

  @ApiOperation({
    summary: '일정 삭제 API',
    description: '일정을 삭제합니다.(생성자)',
  })
  @ApiOkResponse({
    description: '일정 삭제 성공',
    type: DeleteFriendsScheduleSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: ScheduleFailResponse,
  })
  @ApiNotFoundResponse({
    description: '해당 일정을 찾을 수 없습니다.',
    type: DeleteScheduleSuccess,
  })
  @Delete(':scheduleId')
  async deleteSchedule(
    @Param('scheduleId') scheduleId: number,
    @User() user: JwtPayload,
  ) {
    const schedule = await this.scheduleService.deleteSchedule(scheduleId, user.id);
    return { message: '일정 삭제 성공', schedule };
  }
}