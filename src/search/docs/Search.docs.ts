import { ApiProperty } from "@nestjs/swagger";

export class GetSearchDto {
  @ApiProperty({ example: '서울역', description: '검색 미리보기' })
  AREA_NM: string;
}

export class SearchBadRequestResponse {
  @ApiProperty({
    type: 'number', title: '실패 응답 값', description: '오류 코드', example: 400,
  })
  statusCode: number;

  @ApiProperty({
    type: 'string', title: '실패 응답 값', description: '오류 메세지',
    example: '잘못된 검색 결과 입니다.',
  })
  message: string;

  @ApiProperty({
    type: 'string', title: '실패 응답 값', description: 'BadRequest', example: 'BadRequest'
  })
  error: string;
}

export class SearchInternalServerErrorResponse {
  @ApiProperty({
    type: 'number', title: '실패 응답 값', description: '오류 코드', example: 500,
  })
  statusCode: number;

  @ApiProperty({
    type: 'string', title: '실패 응답 값', description: '오류 메세지',
    example: '예기치 못한 오류가 발생했습니다. 다시 한번 실행해 주십시오.',
  })
  message: string;

  @ApiProperty({
    type: 'string', title: '실패 응답 값', description: 'InternalServerError', example: 'InternalServerError'
  })
  error: string;
}