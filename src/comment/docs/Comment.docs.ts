import { ApiExtraModels, ApiProperty } from "@nestjs/swagger";

@ApiExtraModels()
export class CreateCommentSuccess {
  @ApiProperty({
    type: 'string', title: '성공 응답 값', description: '댓글 작성 성공',
  })
  message: string;
}

@ApiExtraModels()
export class CommentFailResponse {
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
export class UpdateCommentSuccess {
  @ApiProperty({
    type: 'string', title: '성공 응답 값', description: '댓글 수정 성공',
  })
  message: string;
}

@ApiExtraModels()
export class DeleteCommentSuccess {
  @ApiProperty({
    type: 'string', title: '성공 응답 값', description: '댓글 삭제 성공',
  })
  message: string;
}