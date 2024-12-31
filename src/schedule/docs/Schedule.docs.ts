import { ApiExtraModels, ApiProperty } from "@nestjs/swagger";

@ApiExtraModels()
export class CreateScheduleSuccess {
  @ApiProperty({
    type: 'string', title: '성공 응답 값', description: '일정 생성 성공',
  })
  message: string;
}

@ApiExtraModels()
export class UpdateScheduleSuccess {
  @ApiProperty({
    type: 'string', title: '성공 응답 값', description: '일정 수정 성공',
  })
  message: string;
}

@ApiExtraModels()
export class DeleteScheduleSuccess {
  @ApiProperty({
    type: 'string', title: '성공 응답 값', description: '일정 삭제 성공',
  })
  message: string;
}

@ApiExtraModels()
export class BucketScheduleSuccess {
  @ApiProperty({
    type: 'string', title: '성공 응답 값', description: '버킷리스트 추가 성공',
  })
  message: string;
}

@ApiExtraModels()
export class CheckScheduleSuccess {
  @ApiProperty({
    type: 'string', title: '성공 응답 값', description: '체크리스트 추가 성공',
  })
  message: string;
}

@ApiExtraModels()
export class UpdateScheduleListsSuccess {
  @ApiProperty({
    type: 'string', title: '성공 응답 값', description: '리스트 수정 성공',
  })
  message: string;
}

@ApiExtraModels()
export class UpdateScheduleListsisCheckedSuccess {
  @ApiProperty({
    type: 'string', title: '성공 응답 값', description: '리스트 활성화/비활성화 성공',
  })
  message: string;
}

@ApiExtraModels()
export class DeleteScheduleListSuccess {
  @ApiProperty({
    type: 'string', title: '성공 응답 값', description: '리스트 삭제 성공',
  })
  message: string;
}

@ApiExtraModels()
export class LocationScheduleSuccess {
  @ApiProperty({
    type: 'string', title: '성공 응답 값', description: '장소 추가 성공',
  })
  message: string;
}

@ApiExtraModels()
export class DeleteScheduleLocationSuccess {
  @ApiProperty({
    type: 'string', title: '성공 응답 값', description: '장소 삭제 성공',
  })
  message: string;
}

@ApiExtraModels()
export class AddFriendsScheduleSuccess {
  @ApiProperty({
    type: 'string', title: '성공 응답 값', description: '친구 초대 성공',
  })
  message: string;
}

@ApiExtraModels()
export class DeleteFriendsScheduleSuccess {
  @ApiProperty({
    type: 'string', title: '성공 응답 값', description: '일정에서 친구 삭제 성공',
  })
  message: string;
}

@ApiExtraModels()
export class ScheduleFailResponse {
  @ApiProperty({
    type: 'number', title: '실패 응답 값', description: '401',
  })
  statusCode: number;

  @ApiProperty({
    type: 'string', title: '실패 응답 값', description: '유효하지 않은 사용자 입니다.',
  })
  message: string;

  @ApiProperty({
    type: 'string', title: '실패 응답 값', description: 'Unauthorized',
  })
  error: string;
}

@ApiExtraModels()
export class ScheduleNotFoundResponse {
  @ApiProperty({
    type: 'number', title: '실패 응답 값', description: '404',
  })
  statusCode: number;

  @ApiProperty({
    type: 'string', title: '실패 응답 값', description: '해당 정보를 찾을 수 없습니다.',
  })
  message: string;

  @ApiProperty({
    type: 'string', title: '실패 응답 값', description: 'NotFound',
  })
  error: string;
}