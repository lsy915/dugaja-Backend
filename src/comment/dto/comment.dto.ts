import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class createCommentDto {
  @ApiProperty({
    description: '댓글 내용',
    example: '정말 알고싶었던 내용이였어요!'
  })
  @IsString()
  @IsNotEmpty()
  content: string;
}

export class updateCommentDto {
  @ApiProperty({
    description: '댓글 내용',
    example: '다시 보니 형편없던 내용이였어요!'
  })
  @IsString()
  @IsNotEmpty()
  content: string;
}
