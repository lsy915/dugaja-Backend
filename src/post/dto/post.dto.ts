import { ApiProperty } from "@nestjs/swagger";
import { IsIn, IsNotEmpty, IsString } from "class-validator";

export class CreatePostDto {
  @ApiProperty({
    description: '제목(ver게시물)',
    example: '스타크래프트 립버전 1.16.1'
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: '내용(ver게시물)',
    example: '스타크래프트 립버전 1.16.1다운 스타크래프트 립버전 1.16.1다운 있을 것 같았다. 그건 실로 벅찬 감격이었다.고마워요 본드. 덕분에 마음이 아주 편해졌어요.고마워할 필요는 없어.킴은 미소지으며 손을 내밀었다. 니콜라는 기쁜 얼굴로 악수를'
  })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({
    description: '글의 타입(카테고리)을 정합니다. (friend, ask, review, with, report)',
    example: 'friend',
    enum: ['friend', 'ask', 'review', 'with', 'report'],
  })
  @IsString()
  @IsIn(['friend', 'ask', 'review', 'with', 'report'])
  @IsNotEmpty()
  type: string;
}

export class UpdatePostDto {
  @ApiProperty({
    description: '수정한 제목(ver게시물)',
    example: '마인크래프트 1.12.5 다운'
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: '수정한 내용(ver게시물)',
    example: '자 안녕하세요 마인크래프트 1.12.5 다운로드에 대해서 알아볼까요? (네이버 이모지) 그럼 마인크래프트 1.12.5 다운로드에 대해서 알아 봤는데요! (네이버 따봉 이모지) 저도 다운로드 받을 수 있으면 좋을텐데요 ㅠㅠ. 그럼 유익한 시간이였죠!'
  })
  @IsString()
  @IsNotEmpty()
  content: string;
}