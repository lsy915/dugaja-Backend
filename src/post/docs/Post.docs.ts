import { ApiExtraModels, ApiProperty } from "@nestjs/swagger";

@ApiExtraModels()
export class CreatePostSuccess {
  @ApiProperty({
      type: 'string', title: '성공 응답 값', description: '게시물 작성 성공',
    })
    message: string;
}

@ApiExtraModels()
export class PostFailResponse {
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
export class PostNotFoundResponse {
  @ApiProperty({
    type: 'number', title: '실패 응답 값', description: '404',
  })
  statusCode: number;

  @ApiProperty({
    type: 'string', title: '실패 응답 값', description: '존재하지 않는 게시판입니다.',
  })
  message: string;

  @ApiProperty({
    type: 'string', title: '실패 응답 값', description: 'NotFound',
  })
  error: string;
}

@ApiExtraModels()
export class UpdatePostSuccess {
  @ApiProperty({
    type: 'string', title: '성공 응답 값', description: '게시물 수정 성공',
  })
  message: string;
}

@ApiExtraModels()
export class DeletePostSuccess {
  @ApiProperty({
    type: 'string', title: '성공 응답 값', description: '게시물 삭제 성공',
  })
  message: string;
}