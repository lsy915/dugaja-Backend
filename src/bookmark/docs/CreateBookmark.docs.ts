import { ApiExtraModels, ApiProperty } from "@nestjs/swagger";

@ApiExtraModels()
export class CreateBookmarkSuccess {
  @ApiProperty({
    type: 'string', title: '성공 응답 값', description: '찜 목록 등록 성공',
  })
  message: string;
}

@ApiExtraModels()
export class DeleteBookmarkSuccess {
  @ApiProperty({
    type: 'string', title: '성공 응답 값', description: '찜 목록 삭제 성공',
  })
  message: string;
}

@ApiExtraModels()
export class UnauthorizedBookmarkFail {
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
export class BadRequestBookmarkFail {
  @ApiProperty({
    type: 'number', title: '실패 응답 값', description: '400',
  })
  statusCode: number;

  @ApiProperty({
    type: 'string', title: '실패 응답 값', description: '잘못된 데이터 전달 입니다.',
  })
  message: string;

  @ApiProperty({
    type: 'string', title: '실패 응답 값', description: 'BadRequest',
  })
  error: string;
}