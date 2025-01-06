import { ApiProperty } from "@nestjs/swagger";

export class GetPostDto {
  @ApiProperty({ example: 1, description: '게시물 ID' })
  id: number;

  @ApiProperty({ example: '스타크래프트 립버전 1.16.1', description: '제목' })
  title: string;

  @ApiProperty({ example: 'friend', description: '타입/카테고리' })
  type: string;

  @ApiProperty({ example: '1efc1100-9d4c-6030-b4f2-8164a8f93b3e', description: '작성자의 ID' })
  userId: string;

  @ApiProperty({ example: '이수엽', description: '작성자의 이름' })
  name: string;

  @ApiProperty({ example: 0, description: '댓글의 수' })
  commentsCount: number;

  @ApiProperty({ example: 0, description: '이미지의 존재 여부' })
  img: boolean;
}

export class GetFriendPostDto {
  @ApiProperty({ example: 1, description: '게시물 ID' })
  id: number;

  @ApiProperty({ example: '친구 구합니다', description: '제목' })
  title: string;

  @ApiProperty({ example: 0, description: '이미지의 존재 여부' })
  img: boolean;

  @ApiProperty({ example: '1efc1100-9d4c-6030-b4f2-8164a8f93b3e', description: '작성자의 ID' })
  userId: string;

  @ApiProperty({ example: '이수엽', description: '작성자의 이름' })
  name: string;

  @ApiProperty({ example: 'friend', description: '타입/카테고리' })
  type: string;

  @ApiProperty({ example: 0, description: '댓글의 수' })
  commentsCount: number;
}

export class GetAskPostDto {
  @ApiProperty({ example: 1, description: '게시물 ID' })
  id: number;

  @ApiProperty({ example: '질문하고싶은게 있는데요', description: '제목' })
  title: string;

  @ApiProperty({ example: 0, description: '이미지의 존재 여부' })
  img: boolean;

  @ApiProperty({ example: '1efc1100-9d4c-6030-b4f2-8164a8f93b3e', description: '작성자의 ID' })
  userId: string;

  @ApiProperty({ example: '이수엽', description: '작성자의 이름' })
  name: string;

  @ApiProperty({ example: 'ask', description: '타입/카테고리' })
  type: string;
  
  @ApiProperty({ example: 0, description: '댓글의 수' })
  commentsCount: number;
}

export class GetReviewPostDto {
  @ApiProperty({ example: 1, description: '게시물 ID' })
  id: number;

  @ApiProperty({ example: '광화문 한복 대여 솔직 후기', description: '제목' })
  title: string;

  @ApiProperty({ example: 0, description: '이미지의 존재 여부' })
  img: boolean;

  @ApiProperty({ example: '1efc1100-9d4c-6030-b4f2-8164a8f93b3e', description: '작성자의 ID' })
  userId: string;

  @ApiProperty({ example: '이수엽', description: '작성자의 이름' })
  name: string;

  @ApiProperty({ example: 'review', description: '타입/카테고리' })
  type: string;
  
  @ApiProperty({ example: 0, description: '댓글의 수' })
  commentsCount: number;
}

export class GetWithPostDto {
  @ApiProperty({ example: 1, description: '게시물 ID' })
  id: number;

  @ApiProperty({ example: '뼈구이매운족발 같이 먹으러 갈사람?', description: '제목' })
  title: string;

  @ApiProperty({ example: 0, description: '이미지의 존재 여부' })
  img: boolean;

  @ApiProperty({ example: '1efc1100-9d4c-6030-b4f2-8164a8f93b3e', description: '작성자의 ID' })
  userId: string;

  @ApiProperty({ example: '이수엽', description: '작성자의 이름' })
  name: string;

  @ApiProperty({ example: 'with', description: '타입/카테고리' })
  type: string;
  
  @ApiProperty({ example: 0, description: '댓글의 수' })
  commentsCount: number;
}

export class GetUserPostDto {
  @ApiProperty({ example: '1efc1100-9d4c-6030-b4f2-8164a8f93b3e', description: '유저 ID' })
  id: string;

  @ApiProperty({ example: '이수엽', description: '유저 이름' })
  name: string;
}

export class GetCommentPostDto {
  @ApiProperty({ example: 1, description: '댓글 ID'})
  id: number;

  @ApiProperty({ example: '이딴게 글이냐', description: '댓글 내용' })
  content: string;

  @ApiProperty({ example: '2024-12-31T05:47:19.118Z', description: '댓글 작성 날짜' })
  createdAt: string;

  @ApiProperty({ type: GetUserPostDto, description: '댓글 작성자' })
  user: GetUserPostDto;
}

export class GetPostByIdDto {
  @ApiProperty({ example: 1, description: '게시물 ID'})
  id: number;

  @ApiProperty({ example: '스타크래프트 립버전 1.16.1', description: '제목' })
  title: string;

  @ApiProperty({ example: '스타크래프트 립버전 1.16.1다운 스타크래프트 립버전 1.16.1다운 있을 것 같았다. 그건 실로 벅찬 감격이었다.고마워요 본드. 덕분에 마음이 아주 편해졌어요.고마워할 필요는 없어.킴은 미소지으며 손을 내밀었다. 니콜라는 기쁜 얼굴로 악수를', description: '내용' })
  constent: string;

  @ApiProperty({ example: '1efc1100-9d4c-6030-b4f2-8164a8f93b3e', description: '글 작성자 ID' })
  pId: string;

  @ApiProperty({ example: '스타크래프트 립버전 1.16.1', description: '글 작성자 이름' })
  name: string;

  @ApiProperty({ example: 0, description: '이미지 존재 여부' })
  img: boolean;

  @ApiProperty({ example: 'friend', description: '타입/카테고리' })
  type: string;

  @ApiProperty({ type: [GetCommentPostDto], description: '댓글' })
  comment: GetUserPostDto[];
}